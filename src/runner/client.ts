/** The app's side of the runner: sends jobs to the sandboxed frame and checks what comes back. */
import { z } from "../lib/zod";
import { runChecks, type Check, type CheckReport } from "./checks";
import type { Files, Job, Language, RunResult } from "./protocol";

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
  z.object({ type: z.literal("ready") }),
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

  const unsubscribe = channel.subscribe((data) => {
    const message = frameMessage.safeParse(data);
    if (!message.success) return;
    if (message.data.type === "ready") markReady();
    else answer?.(message.data);
  });

  function send(job: Job, stopsBefore: number): Promise<RunResult> {
    const id = ++lastId;
    const stopped = { status: "stopped" as const, stdout: "", stderr: "", diagnostics: [], truncated: false, durationMs: 0 };
    return new Promise((resolve, reject) => {
      if (disposed) return resolve(stopped);
      const refuse = (reason: string) => {
        clearTimeout(timer);
        answer = null;
        reject(new RunnerUnavailableError(reason));
      };
      const timer = setTimeout(() => refuse("The code runner did not answer."), ANSWER_LIMIT_MS);
      abandon = () => {
        clearTimeout(timer);
        answer = null;
        resolve(stopped);
      };
      ready.then(() => {
        if (disposed) return;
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

  function enqueue(job: Job) {
    const stopsBefore = stops;
    const next = queue.then(() => send(job, stopsBefore));
    queue = next.catch(() => {});
    return next;
  }

  return {
    run: ({ stdin = "", ...input }: RunInput) => enqueue({ ...input, stdin }),
    check: (input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport> =>
      runChecks(enqueue, input),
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
