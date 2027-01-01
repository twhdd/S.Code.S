import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

/** What the frame's parent sees, and the workers it starts. */
type Harness = {
  /** The parent's messages, as the frame hears them. */
  ask: (data: object) => void;
  parentSees: () => object[];
  workers: FakeWorker[];
};

class FakeWorker {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: ((event: { message: string }) => void) | null = null;
  posted: unknown[] = [];
  terminated = false;
  postMessage = vi.fn((data: unknown) => this.posted.push(data));
  terminate = vi.fn(() => {
    this.terminated = true;
  });
  /** A message from the worker, whether its own code or learner code sent it. */
  emit(data: object) {
    this.onmessage?.({ data });
  }
}

/** Loads the frame afresh, as a page does, with its parent, workers and timers faked. */
async function loadFrame(): Promise<Harness> {
  const workers: FakeWorker[] = [];
  const parentMessages: object[] = [];
  let heard: ((event: { data: unknown; source: unknown }) => void) | undefined;
  vi.stubGlobal("location", { href: "https://app.test/runner/index.html" });
  vi.stubGlobal("document", { createElement: () => ({}), head: { append: vi.fn() }, body: { textContent: "" } });
  vi.stubGlobal("self", { origin: "null" });
  vi.stubGlobal("parent", { postMessage: (data: object) => parentMessages.push(data) });
  vi.stubGlobal("addEventListener", (type: string, listener: typeof heard) => {
    if (type === "message") heard = listener;
  });
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, text: async () => "/* worker */" })));
  vi.stubGlobal(
    "Worker",
    class extends FakeWorker {
      constructor() {
        super();
        workers.push(this);
      }
    },
  );
  URL.createObjectURL = vi.fn(() => "blob:worker");
  URL.revokeObjectURL = vi.fn();
  vi.resetModules();
  await import("./frame");
  await vi.waitFor(() => expect(parentMessages.some((m) => (m as { type: string }).type === "ready")).toBe(true));
  const ask = (data: object) => heard?.({ data, source: parent });
  return { ask, parentSees: () => parentMessages, workers };
}

const PYTHON_JOB = { language: "python", files: { "main.py": "print(1)" }, stdin: "" };
const run = (id: number) => ({ type: "run", id, job: PYTHON_JOB });
const OK = { status: "ok", diagnostics: [] };

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (URL as { createObjectURL?: unknown }).createObjectURL;
  delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
});

describe("warming a runtime", () => {
  test("a warm message starts the worker with no job, and the job is sent as soon as it is ready", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    expect(frame.workers).toHaveLength(1);
    expect(frame.workers[0].posted).toEqual([]);
    frame.workers[0].emit({ type: "ready" });
    frame.ask(run(1));
    expect(frame.workers[0].posted).toEqual([PYTHON_JOB]);
    expect(frame.workers).toHaveLength(1);
  });

  test("a Run that arrives during the load waits for it, then sends its job", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    frame.ask(run(1));
    expect(frame.workers[0].posted).toEqual([]);
    frame.workers[0].emit({ type: "ready" });
    expect(frame.workers[0].posted).toEqual([PYTHON_JOB]);
  });

  test("a Run that joins a load that fails is told so", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    frame.ask(run(1));
    frame.workers[0].emit({ type: "load-failed", message: "no network" });
    expect(frame.parentSees()).toContainEqual({ type: "unavailable", id: 1, message: "no network" });
  });

  test("a warm load that fails with no Run waiting is dropped, and nothing restarts it", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    frame.workers[0].emit({ type: "load-failed", message: "no network" });
    expect(frame.workers[0].terminated).toBe(true);
    expect(frame.workers).toHaveLength(1);
    frame.ask(run(1));
    expect(frame.workers).toHaveLength(2);
  });

  test("a warm load that never finishes is dropped after the load limit, with no Run waiting", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    vi.advanceTimersByTime(60_000);
    expect(frame.workers[0].terminated).toBe(true);
    expect(frame.workers).toHaveLength(1);
  });

  test("a Run that joins a slow load is held to its own limit from the Run", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    vi.advanceTimersByTime(30_000);
    frame.ask(run(1));
    vi.advanceTimersByTime(59_000);
    expect(frame.parentSees()).not.toContainEqual(expect.objectContaining({ type: "unavailable" }));
    vi.advanceTimersByTime(1_000);
    expect(frame.parentSees()).toContainEqual({ type: "unavailable", id: 1, message: "Loading took too long." });
  });

  test("a warm message does nothing for JavaScript, which starts with its Run, or for a runtime already started", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "javascript" });
    frame.ask({ type: "warm", language: "python" });
    frame.ask({ type: "warm", language: "python" });
    expect(frame.workers).toHaveLength(1);
  });
});

describe("a worker that has run learner code", () => {
  test("its load messages are not heard once the job is over", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "done", outcome: OK });
    const before = frame.parentSees().length;
    frame.workers[0].emit({ type: "load-failed", message: "forged" });
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "done", outcome: OK });
    expect(frame.parentSees()).toHaveLength(before);
    expect(frame.workers[0].terminated).toBe(false);
    expect(frame.workers).toHaveLength(1);
  });

  test("output and progress messages left behind by learner code are not heard between runs", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "done", outcome: OK });
    const before = frame.parentSees().length;
    frame.workers[0].emit({ type: "out", stream: "stdout", text: "forged" });
    frame.workers[0].emit({ type: "running" });
    frame.workers[0].emit({ type: "truncated" });
    vi.advanceTimersByTime(60_000);
    expect(frame.parentSees()).toHaveLength(before);
    expect(frame.workers[0].terminated).toBe(false);
  });

  test("a forged ready during a later Run does not send a job twice", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "done", outcome: OK });
    frame.ask(run(2));
    frame.workers[0].emit({ type: "ready" });
    expect(frame.workers[0].posted).toEqual([PYTHON_JOB, PYTHON_JOB]);
  });
});

describe("a Run that times out or is stopped", () => {
  test("replaces the worker at once, and the next Run finds the replacement", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "running" });
    vi.advanceTimersByTime(5_000);
    expect(frame.parentSees()).toContainEqual(expect.objectContaining({ type: "result", id: 1 }));
    expect(frame.workers).toHaveLength(2);
    expect(frame.workers[1].posted).toEqual([]);
    frame.workers[1].emit({ type: "ready" });
    frame.ask(run(2));
    expect(frame.workers[1].posted).toEqual([PYTHON_JOB]);
    expect(frame.workers).toHaveLength(2);
  });

  test("a Stop while the worker is still loading keeps that load for the next Run", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.ask({ type: "stop" });
    expect(frame.workers).toHaveLength(1);
    expect(frame.workers[0].terminated).toBe(false);
    expect(frame.parentSees()).toContainEqual(expect.objectContaining({ type: "result", id: 1 }));
    frame.workers[0].emit({ type: "ready" });
    expect(frame.workers[0].posted).toEqual([]);
    frame.ask(run(2));
    expect(frame.workers[0].posted).toEqual([PYTHON_JOB]);
    expect(frame.workers).toHaveLength(1);
  });

  test("a kept load that never finishes is dropped after the load limit", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.ask({ type: "stop" });
    vi.advanceTimersByTime(60_000);
    expect(frame.workers[0].terminated).toBe(true);
    expect(frame.workers).toHaveLength(1);
  });

  test("a Stop after the job is posted replaces the worker, which has run learner code", async () => {
    const frame = await loadFrame();
    frame.ask(run(1));
    frame.workers[0].emit({ type: "ready" });
    frame.ask({ type: "stop" });
    expect(frame.workers[0].terminated).toBe(true);
    expect(frame.workers).toHaveLength(2);
    frame.workers[0].emit({ type: "done", outcome: OK });
    expect(frame.parentSees().filter((m) => (m as { type: string }).type === "result")).toHaveLength(1);
  });

  test("a Stop during a warm load with no job does nothing", async () => {
    const frame = await loadFrame();
    frame.ask({ type: "warm", language: "python" });
    frame.ask({ type: "stop" });
    expect(frame.workers).toHaveLength(1);
    expect(frame.workers[0].terminated).toBe(false);
  });

  test("repeated timeouts leave one live worker", async () => {
    const frame = await loadFrame();
    for (let id = 1; id <= 3; id++) {
      frame.ask(run(id));
      frame.workers.at(-1)!.emit({ type: "ready" });
      frame.workers.at(-1)!.emit({ type: "running" });
      vi.advanceTimersByTime(5_000);
    }
    expect(frame.workers.filter((worker) => !worker.terminated)).toHaveLength(1);
  });

  test("javascript is not replaced, since each of its Runs starts afresh", async () => {
    const frame = await loadFrame();
    frame.ask({ ...run(1), job: { language: "javascript", files: { "main.js": "" }, stdin: "" } });
    frame.workers[0].emit({ type: "ready" });
    frame.workers[0].emit({ type: "done", outcome: { status: "timeout", diagnostics: [] } });
    expect(frame.workers).toHaveLength(1);
  });
});
