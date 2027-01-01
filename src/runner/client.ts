/** The app's side of the runner: sends jobs to the sandboxed frame and checks what comes back. */
import { z } from "../lib/zod";
import { runChecks, type Check, type CheckReport } from "./checks";
import { mainFile, type Files, type Job, type Language, type RunResult } from "./protocol";

/** How long to wait for an answer. The frame has its own, shorter limits. */
const ANSWER_LIMIT_MS = 120_000;

const diagnostic = z.object({
  file: z.string(),
  line: z.number(),
  column: z.number().optional(),
  severity: z.enum(["error", "warning"]),
  message: z.string(),
});

const runResult = z.object({
  status: z.enum(["ok", "compile-error", "error", "timeout", "stopped"]),
  stdout: z.string(),
  stderr: z.string(),
  diagnostics: z.array(diagnostic),
  tables: z.array(z.object({ columns: z.array(z.string()), rows: z.array(z.array(z.unknown())) })).optional(),
  value: z.unknown().optional(),
  constructs: z.array(z.string()).optional(),
  truncated: z.boolean(),
  durationMs: z.number(),
});

const frameMessage = z.discriminatedUnion("type", [
  // `loaded` lists the languages whose code reached the frame. Older frames do not send it.
  z.object({ type: z.literal("ready"), loaded: z.array(z.string()).optional() }),
  z.object({ type: z.literal("result"), id: z.number(), result: z.unknown() }),
  z.object({ type: z.literal("unavailable"), id: z.number(), message: z.string() }),
]);

export class RunnerUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RunnerUnavailableError";
  }
}

export type Channel = {
  post(message: object): void;
  /** Gives back what ends the subscription. */
  subscribe(handler: (data: unknown) => void): void | (() => void);
};

/** Talks to the runner frame, ignoring messages from anywhere else. */
export function frameChannel(frame: HTMLIFrameElement): Channel {
  return {
    post: (message) => frame.contentWindow?.postMessage(message, "*"),
    subscribe: (handler) => {
      // A removed frame has no window, and a message can arrive with no sender.
      const listener = (event: MessageEvent) => {
        if (frame.contentWindow && event.source === frame.contentWindow) handler(event.data);
      };
      addEventListener("message", listener);
      return () => removeEventListener("message", listener);
    },
  };
}

/**
 * Talks to the launcher on this PC, which runs code with real compilers. `send` is `fetch`;
 * the browser adds the page's Origin, which the launcher insists on.
 */
export function localChannel(send: typeof fetch = (url, init) => fetch(url, init)): Channel {
  let hear: (data: unknown) => void = () => {};
  /** The run in hand. Its ID is new each time, because every tab counts its jobs from 1. */
  let current: { run: string; controller: AbortController } | undefined;

  const ask = (path: string, body: object, signal?: AbortSignal) =>
    send(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });

  async function start(id: number, { language, files, stdin, inspect, call, query }: Job) {
    current?.controller.abort();
    const mine = { run: crypto.randomUUID(), controller: new AbortController() };
    current = mine;
    const unavailable = (message: string) => hear({ type: "unavailable", id, message });
    if (inspect || call || query) return unavailable("The compiler on this PC only runs programs.");
    try {
      const code = files[mainFile(language)] ?? "";
      const response = await ask("/api/run", { language, code, input: stdin, id: mine.run }, mine.controller.signal);
      const body = await response.json();
      if (response.ok) hear({ type: "result", id, result: body });
      else unavailable(String(body.message));
    } catch (error) {
      if (mine.controller.signal.aborted) return;
      console.warn("The launcher could not be asked to run the code.", error);
      unavailable("S.Code.S did not answer. Check that it is still running, then try again.");
    }
  }

  return {
    post(message) {
      const sent = message as { type: "run"; id: number; job: Job } | { type: "stop" };
      if (sent.type === "run") void start(sent.id, sent.job);
      // If this cannot be sent, the run still ends at its time limit.
      else if (current) ask("/api/stop", { id: current.run }).catch((error) => console.warn("Could not stop.", error));
    },
    subscribe(handler) {
      hear = handler;
      queueMicrotask(() => hear({ type: "ready" }));
      // Dropping the request is how the launcher learns to end the program.
      return () => current?.controller.abort();
    },
  };
}

type RunInput = { language: Language; files: Files; stdin?: string };

export function createRunner(channel: Channel) {
  let lastId = 0;
  let stops = 0;
  let disposed = false;
  /** Ends the job in hand, for when no answer can arrive. */
  let abandon = () => {};
  let queue: Promise<unknown> = Promise.resolve();
  let answer: ((message: z.infer<typeof frameMessage>) => void) | null = null;
  let markReady = () => {};
  const ready = new Promise<void>((resolve) => (markReady = resolve));
  let frameReady: { loaded?: string[] } | undefined;

  const unsubscribe = channel.subscribe((data) => {
    const message = frameMessage.safeParse(data);
    if (!message.success) return;
    if (message.data.type === "ready") {
      frameReady = message.data;
      markReady();
    } else answer?.(message.data);
  });

  function send(job: Job, stopsBefore: number): Promise<RunResult> {
    const id = ++lastId;
    const stopped = { status: "stopped" as const, stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 0 };
    return new Promise((resolve, reject) => {
      if (disposed) return resolve(stopped);
      /** Set once this job has ended one way or another, so a late "ready" cannot start it. */
      let over = false;
      const refuse = (reason: string) => {
        over = true;
        clearTimeout(timer);
        answer = null;
        reject(new RunnerUnavailableError(reason));
      };
      const timer = setTimeout(() => refuse("The code runner did not answer."), ANSWER_LIMIT_MS);
      abandon = () => {
        over = true;
        clearTimeout(timer);
        answer = null;
        resolve(stopped);
      };
      ready.then(() => {
        if (disposed || over) return;
        // Stop was pressed while this job waited, and the frame never heard of it.
        if (stops !== stopsBefore) {
          clearTimeout(timer);
          return resolve(stopped);
        }
        answer = (message) => {
          if (message.type === "ready" || message.id !== id) return;
          if (message.type === "unavailable") return refuse(message.message);
          const result = runResult.safeParse(message.result);
          if (!result.success) return refuse("The code runner sent an unreadable result.");
          clearTimeout(timer);
          answer = null;
          resolve(result.data);
        };
        channel.post({ type: "run", id, job });
      });
    });
  }

  function enqueue(job: Job, stopsBefore = stops) {
    const next = queue.then(() => send(job, stopsBefore));
    queue = next.catch(() => {});
    return next;
  }

  return {
    run: ({ stdin = "", ...input }: RunInput) => enqueue({ ...input, stdin }),
    /** Whether the frame has answered and has this language's code, so a Run would not wait for an answer that cannot come. */
    prepared: (language: Language) =>
      frameReady !== undefined && (frameReady.loaded === undefined || frameReady.loaded.includes(language)),
    /** Starts this language's worker before any Run. Only a frame can do this: the PC's compilers have no such step. */
    warm: (language: Language) => {
      void ready.then(() => {
        if (!disposed) channel.post({ type: "warm", language });
      });
    },
    check: (input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport> => {
      // Counted once for the whole report: a Stop between two results must end the checks, not only a run in flight.
      const stopsAtStart = stops;
      return runChecks((job) => enqueue(job, stopsAtStart), input);
    },
    stop: () => {
      stops++;
      channel.post({ type: "stop" });
    },
    /** For a frame that is being thrown away. */
    dispose: () => {
      disposed = true;
      abandon();
      unsubscribe?.();
    },
  };
}
