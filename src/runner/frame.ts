/**
 * Runs inside the sandboxed iframe. It owns the workers, enforces the time limits
 * and answers the app by message.
 */
import { runnerPolicy } from "../../launcher/policy.mjs";
import { createOutput } from "./output";
import type { Job, Language, Outcome, RunResult, WorkerMessage } from "./protocol";
import { discardPreview, runPreview } from "./web/preview";

const LOAD_LIMIT_MS = 60_000;
const COMPILE_LIMIT_MS = 30_000;
const RUN_LIMIT_MS = 5_000;

const base = new URL("./", location.href).href;

// Before any worker exists, so that every worker inherits it.
const meta = document.createElement("meta");
meta.httpEquiv = "Content-Security-Policy";
meta.content = runnerPolicy(base);
document.head.append(meta);

const WORKERS: Partial<Record<Language, string>> = {
  javascript: "javascript.worker.js",
  python: "python.worker.js",
  sql: "sql.worker.js",
  cpp: "cpp.worker.js",
  c: "c.worker.js",
  csharp: "csharp.worker.js",
};
/** These start afresh for every run, so nothing carries over. */
const SINGLE_USE: Language[] = ["javascript"];

type Slot = {
  worker: Worker;
  url: string;
  ready: boolean;
  /** The job waiting for the worker to be ready, if any. */
  onReady?: () => void;
  /** Drops a load that nobody waits for once it has taken LOAD_LIMIT_MS. */
  loadTimer?: ReturnType<typeof setTimeout>;
};
const slots = new Map<Language, Slot>();
let stopCurrent: (() => void) | null = null;

const reply = (message: object) => parent.postMessage(message, "*");

/**
 * The workers' code, read up front and put straight into their blobs. A script brought in with
 * importScripts from another origin counts as hidden, and browsers then report no unhandled
 * rejections from learner code run by it.
 */
const sources = new Map<Language, string>();

async function loadSources() {
  await Promise.all(
    Object.entries(WORKERS).map(async ([language, file]) => {
      const response = await fetch(base + file);
      if (response.ok) sources.set(language as Language, await response.text());
    }),
  );
}

/**
 * Starts a worker's load. Until it is ready no learner code has run in it, so only its load
 * messages are heard.
 */
function start(language: Language): Slot {
  const script = [`self.BASE=${JSON.stringify(base)};`, sources.get(language) ?? ""];
  const url = URL.createObjectURL(new Blob(script, { type: "text/javascript" }));
  const slot: Slot = { worker: new Worker(url), url, ready: false };
  slots.set(language, slot);
  listenForLoad(slot, () => dropQuietly(slot, language));
  slot.loadTimer = setTimeout(() => dropQuietly(slot, language), LOAD_LIMIT_MS);
  return slot;
}

function listenForLoad(slot: Slot, failed: (message: string) => void) {
  slot.worker.onerror = (event) => failed(event.message || "The language runtime failed to load.");
  slot.worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
    if (data?.type === "ready") markReady(slot);
    else if (data?.type === "load-failed") failed(String(data.message));
  };
}

/** The load is over: its handlers go, so nothing later is heard, and a waiting job is sent. */
function markReady(slot: Slot) {
  slot.ready = true;
  clearTimeout(slot.loadTimer);
  slot.worker.onmessage = slot.worker.onerror = null;
  const next = slot.onReady;
  slot.onReady = undefined;
  next?.();
}

/** A Run that stopped while its worker loaded leaves the load running, so the next Run need not start it again. */
function keepLoading(slot: Slot, language: Language) {
  slot.onReady = undefined;
  listenForLoad(slot, () => dropQuietly(slot, language));
  slot.loadTimer = setTimeout(() => dropQuietly(slot, language), LOAD_LIMIT_MS);
}

/** A load that fails or stalls with no Run waiting is dropped. The next Run starts afresh, so nothing retries. */
function dropQuietly(slot: Slot, language: Language) {
  if (slots.get(language) === slot) discard(language);
}

function discard(language: Language) {
  const slot = slots.get(language);
  if (slot) {
    clearTimeout(slot.loadTimer);
    slot.worker.onmessage = slot.worker.onerror = null;
    slot.worker.terminate();
    URL.revokeObjectURL(slot.url);
  }
  slots.delete(language);
}

/** The app asks for a runtime before any Run, so the first Run only waits for what is left of the load. */
function warm(language: Language) {
  if (!sources.has(language) || SINGLE_USE.includes(language) || slots.has(language)) return;
  start(language);
}

function runWeb(id: number, job: Job) {
  const output = createOutput();
  const began = performance.now();
  const finish = (status: RunResult["status"], outcome?: Outcome) => {
    clearTimeout(timer);
    stopCurrent = null;
    // A check (which asks for `query`) is over once it has its answer. A Run keeps the page the learner sees.
    if (status === "stopped" || status === "timeout" || job.query) discardPreview();
    const result: RunResult = {
      diagnostics: [],
      ...outcome,
      ...output.read(),
      status,
      durationMs: Math.round(performance.now() - began),
    };
    reply({ type: "result", id, result });
  };
  const timer = setTimeout(() => finish("timeout"), RUN_LIMIT_MS);
  stopCurrent = () => finish("stopped");
  runPreview(job, output.write, (outcome) => finish(outcome.status, outcome));
}

function run(id: number, job: Job) {
  if (job.language === "web") return runWeb(id, job);
  if (!WORKERS[job.language]) {
    reply({ type: "unavailable", id, message: `${job.language} is not supported yet.` });
    return;
  }
  if (!sources.has(job.language)) {
    reply({ type: "unavailable", id, message: "The language runtime failed to load." });
    return;
  }

  const output = createOutput();
  const slot = slots.get(job.language) ?? start(job.language);
  // A Run that joins a load is held to its own limit, counted from now.
  clearTimeout(slot.loadTimer);
  let began = performance.now();
  let timer = setTimeout(() => fail("Loading took too long."), LOAD_LIMIT_MS);
  let cut = false;
  let compiling = false;
  let running = false;
  // Until the job is posted, no learner code has run in the worker, so its load is worth keeping.
  let posted = false;

  const end = () => {
    clearTimeout(timer);
    slot.worker.onmessage = slot.worker.onerror = null;
    slot.onReady = undefined;
    stopCurrent = null;
  };
  const finish = (status: RunResult["status"], outcome?: Outcome) => {
    end();
    const loading = !posted && !slot.ready;
    if (loading) keepLoading(slot, job.language);
    const gone = !loading && (!outcome || outcome.restart);
    if (gone || SINGLE_USE.includes(job.language)) discard(job.language);
    const printed = output.read();
    const result: RunResult = {
      diagnostics: [],
      ...outcome,
      ...printed,
      truncated: cut || printed.truncated || Boolean(outcome?.truncated),
      status,
      durationMs: Math.round(performance.now() - began),
    };
    reply({ type: "result", id, result });
    // A worker that was stopped, timed out or asked to restart is replaced, so the next Run finds it loading or loaded.
    if (gone && !SINGLE_USE.includes(job.language)) start(job.language);
  };
  function fail(message: string) {
    end();
    discard(job.language);
    reply({ type: "unavailable", id, message });
  }
  const onJobMessage = ({ data }: MessageEvent<WorkerMessage>) => {
    // Learner code shares this channel, so nothing here is taken on trust.
    if (data?.type === "compiling" && !compiling && !running) {
      // Once, like "running" below.
      compiling = true;
      clearTimeout(timer);
      began = performance.now();
      timer = setTimeout(() => {
        output.write("stderr", "Compiling took too long.\n");
        finish("error");
      }, COMPILE_LIMIT_MS);
    } else if (data?.type === "running" && !running) {
      // Only once: learner code could send this again to restart its own time limit.
      running = true;
      clearTimeout(timer);
      began = performance.now();
      timer = setTimeout(() => finish("timeout"), RUN_LIMIT_MS);
    } else if (data?.type === "out" && (data.stream === "stdout" || data.stream === "stderr")) {
      output.write(data.stream, String(data.text));
    } else if (data?.type === "truncated") {
      cut = true;
    } else if (data?.type === "done" && data.outcome) {
      finish(data.outcome.status, data.outcome);
    }
  };
  // Once the job is posted the worker runs learner code, so only job messages are heard from it.
  const send = () => {
    posted = true;
    slot.worker.onerror = (event) => fail(event.message || "The language runtime failed to load.");
    slot.worker.onmessage = onJobMessage;
    slot.worker.postMessage(job);
  };

  stopCurrent = () => finish("stopped");
  if (slot.ready) send();
  else {
    slot.onReady = send;
    listenForLoad(slot, fail);
  }
}

// Without its own origin this page could read saved progress, so it refuses to work.
if (self.origin === "null") {
  addEventListener("message", ({ source, data }) => {
    if (source !== parent) return;
    if (data?.type === "run") {
      stopCurrent?.();
      run(data.id, data.job);
    } else if (data?.type === "warm") {
      warm(data.language);
    } else if (data?.type === "stop") {
      stopCurrent?.();
    }
  });
  // Ready either way: a language whose code did not arrive says so when asked to run.
  loadSources()
    .catch((error) => console.error("Could not load the runner's workers:", error))
    .finally(() => reply({ type: "ready", loaded: [...sources.keys()] }));
} else {
  document.body.textContent = "The code runner only works inside the app.";
}
