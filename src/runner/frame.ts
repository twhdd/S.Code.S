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

type Slot = { worker: Worker; url: string; ready: boolean };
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

function start(language: Language): Slot {
  const script = [`self.BASE=${JSON.stringify(base)};`, sources.get(language) ?? ""];
  const url = URL.createObjectURL(new Blob(script, { type: "text/javascript" }));
  const slot = { worker: new Worker(url), url, ready: false };
  slots.set(language, slot);
  return slot;
}

function discard(language: Language) {
  const slot = slots.get(language);
  if (slot) {
    slot.worker.terminate();
    URL.revokeObjectURL(slot.url);
  }
  slots.delete(language);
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
  let began = performance.now();
  let timer = setTimeout(() => fail("Loading took too long."), LOAD_LIMIT_MS);
  let cut = false;
  let compiling = false;
  let running = false;

  const end = () => {
    clearTimeout(timer);
    slot.worker.onmessage = slot.worker.onerror = null;
    stopCurrent = null;
  };
  const finish = (status: RunResult["status"], outcome?: Outcome) => {
    end();
    if (!outcome || outcome.restart || SINGLE_USE.includes(job.language)) discard(job.language);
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
  };
  function fail(message: string) {
    end();
    discard(job.language);
    reply({ type: "unavailable", id, message });
  }
  const send = () => slot.worker.postMessage(job);

  stopCurrent = () => finish("stopped");
  slot.worker.onerror = (event) => fail(event.message || "The language runtime failed to load.");
  slot.worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
    // Learner code shares this channel, so nothing here is taken on trust.
    if (data?.type === "ready" && !slot.ready) {
      slot.ready = true;
      send();
    } else if (data?.type === "load-failed") {
      fail(String(data.message));
    } else if (data?.type === "compiling" && !compiling && !running) {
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
  if (slot.ready) send();
}

// Without its own origin this page could read saved progress, so it refuses to work.
if (self.origin === "null") {
  addEventListener("message", ({ source, data }) => {
    if (source !== parent) return;
    if (data?.type === "run") {
      stopCurrent?.();
      run(data.id, data.job);
    } else if (data?.type === "stop") {
      stopCurrent?.();
    }
  });
  // Ready either way: a language whose code did not arrive says so when asked to run.
  loadSources()
    .catch((error) => console.error("Could not load the runner's workers:", error))
    .finally(() => reply({ type: "ready" }));
} else {
  document.body.textContent = "The code runner only works inside the app.";
}
