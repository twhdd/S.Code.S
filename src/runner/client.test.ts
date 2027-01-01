import { describe, expect, test, vi } from "vitest";
import { createRunner, frameChannel, RunnerUnavailableError, type Channel } from "./client";

const RESULT = { status: "ok", stdout: "1", stderr: "", diagnostics: [], truncated: false, durationMs: 2 };

type Sent = { type: string; id: number };

/** A runner frame that answers as told. */
function fakeChannel(answer: (message: Sent) => unknown) {
  const sent: Sent[] = [];
  let hear: (data: unknown) => void = () => {};
  const channel: Channel = {
    post(message) {
      sent.push(message as Sent);
      const reply = answer(message as Sent);
      if (reply) queueMicrotask(() => hear(reply));
    },
    subscribe(handler) {
      hear = handler;
      queueMicrotask(() => hear({ type: "ready" }));
    },
  };
  return { channel, sent };
}

const input = { language: "python", files: { "main.py": "print(1)" } } as const;

describe("talking to the runner frame", () => {
  test("sends a job and returns the frame's result", async () => {
    const { channel, sent } = fakeChannel(({ id }) => ({ type: "result", id, result: RESULT }));
    await expect(createRunner(channel).run(input)).resolves.toEqual(RESULT);
    expect(sent[0]).toMatchObject({ type: "run", job: { stdin: "", files: input.files } });
  });

  test("runs one job at a time", async () => {
    const { channel, sent } = fakeChannel(({ id }) => ({ type: "result", id, result: RESULT }));
    const runner = createRunner(channel);
    const both = Promise.all([runner.run(input), runner.run(input)]);
    expect(sent.length).toBeLessThan(2);
    await both;
    expect(sent.map((message) => message.id)).toEqual([1, 2]);
  });

  test("rejects when the language cannot load, and works again afterwards", async () => {
    let fail = true;
    const { channel } = fakeChannel(({ id }) =>
      fail ? { type: "unavailable", id, message: "no Python" } : { type: "result", id, result: RESULT },
    );
    const runner = createRunner(channel);
    await expect(runner.run(input)).rejects.toBeInstanceOf(RunnerUnavailableError);
    fail = false;
    await expect(runner.run(input)).resolves.toEqual(RESULT);
  });

  test("rejects a result that is not shaped like one", async () => {
    const { channel } = fakeChannel(({ id }) => ({ type: "result", id, result: { status: "great" } }));
    await expect(createRunner(channel).run(input)).rejects.toBeInstanceOf(RunnerUnavailableError);
  });

  // Leaving a web lesson throws the preview away while it may still be running.
  test("ends waiting and queued jobs as stopped when the frame is thrown away", async () => {
    vi.useFakeTimers();
    const { channel, sent } = fakeChannel(() => null);
    const runner = createRunner(channel);
    const jobs = Promise.all([runner.run(input), runner.run(input)]);
    await vi.advanceTimersByTimeAsync(0);
    runner.dispose();
    await expect(jobs).resolves.toMatchObject([{ status: "stopped" }, { status: "stopped" }]);
    expect(sent).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });

  // The frame may take 60 s to load, 30 s to compile and 5 s to run.
  test("waits longer than the frame's limits together before giving up", async () => {
    vi.useFakeTimers();
    const { channel } = fakeChannel(() => null);
    let refused = false;
    createRunner(channel).run(input).catch(() => (refused = true));
    await vi.advanceTimersByTimeAsync(95_000);
    expect(refused).toBe(false);
    await vi.advanceTimersByTimeAsync(25_000);
    expect(refused).toBe(true);
    vi.useRealTimers();
  });

  // A frame that is slow to say ready must not run a job the learner has already been told failed.
  test("does not post a job that was refused before the frame said ready", async () => {
    vi.useFakeTimers();
    const sent: Sent[] = [];
    let hear: (data: unknown) => void = () => {};
    const channel: Channel = {
      post: (message) => void sent.push(message as Sent),
      subscribe: (handler) => void (hear = handler),
    };
    let refused = false;
    createRunner(channel).run(input).catch(() => (refused = true));
    await vi.advanceTimersByTimeAsync(120_000);
    expect(refused).toBe(true);
    hear({ type: "ready" });
    await vi.advanceTimersByTimeAsync(0);
    expect(sent.filter((message) => message.type === "run")).toEqual([]);
    vi.useRealTimers();
  });

  test("asks the frame to stop", () => {
    const { channel, sent } = fakeChannel(() => null);
    createRunner(channel).stop();
    expect(sent).toEqual([{ type: "stop" }]);
  });
});

describe("stopping early", () => {
  test("drops a job that was still waiting for the frame", async () => {
    const { channel, sent } = fakeChannel(({ id }) => ({ type: "result", id, result: RESULT }));
    const runner = createRunner(channel);
    const pending = runner.run(input);
    runner.stop();
    await expect(pending).resolves.toMatchObject({ status: "stopped" });
    expect(sent.filter((message) => message.type === "run")).toEqual([]);
    await expect(runner.run(input)).resolves.toEqual(RESULT);
  });
});

describe("stopping a check", () => {
  // Stop is pressed while check 1 is still with the frame, so check 2 must not start.
  test("does not start the next check after Stop, even when it came between results", async () => {
    const held: { runner?: ReturnType<typeof createRunner> } = {};
    const { channel, sent } = fakeChannel(({ id }) => {
      if (id === 1) held.runner?.stop();
      return { type: "result", id, result: RESULT };
    });
    const runner = createRunner(channel);
    held.runner = runner;
    const checks = [
      { id: "a", type: "output", expected: "1", message: "Print 1." },
      { id: "b", type: "output", stdin: "2", expected: "1", message: "Print 1." },
    ] as const;
    const report = await runner.check({ language: "python", files: { "main.py": "print(1)" }, checks: [...checks] });
    expect(report).toMatchObject({ stopped: true });
    expect(sent.filter((message) => message.type === "run")).toHaveLength(1);
  });
});

describe("a discarded runner", () => {
  test("stops listening, and ignores a message with no sender", () => {
    const listeners = new Set<(event: unknown) => void>();
    vi.stubGlobal("addEventListener", (_: string, listener: (event: unknown) => void) => listeners.add(listener));
    vi.stubGlobal("removeEventListener", (_: string, listener: (event: unknown) => void) => listeners.delete(listener));
    const frame = { contentWindow: null } as HTMLIFrameElement;
    const heard: unknown[] = [];
    const channel = frameChannel(frame);
    channel.subscribe((data) => heard.push(data));
    listeners.forEach((listener) => listener({ source: null, data: "stray" }));
    expect(heard).toEqual([]);
    createRunner(channel).dispose();
    // The first subscription above is this test's own; the runner's is gone.
    expect(listeners.size).toBe(1);
    vi.unstubAllGlobals();
  });
});

describe("warming the frame's runtime", () => {
  test("posts a warm message once the frame is ready", async () => {
    const { channel, sent } = fakeChannel(() => undefined);
    createRunner(channel).warm("python");
    await Promise.resolve();
    await Promise.resolve();
    expect(sent).toContainEqual({ type: "warm", language: "python" });
  });

  test("posts nothing once the runner is disposed", async () => {
    const { channel, sent } = fakeChannel(() => undefined);
    const runner = createRunner(channel);
    runner.dispose();
    runner.warm("python");
    await Promise.resolve();
    await Promise.resolve();
    expect(sent.filter((message) => message.type === "warm")).toEqual([]);
  });

  test("a frame that reports the code it has lacks the rest, and one that reports none has them all", () => {
    const answer = (ready: object) => {
      let hear: (data: unknown) => void = () => {};
      const channel: Channel = { post() {}, subscribe: (handler) => void (hear = handler) };
      const runner = createRunner(channel);
      hear(ready);
      return runner;
    };
    expect(answer({ type: "ready", loaded: ["c"] }).prepared("c")).toBe(true);
    expect(answer({ type: "ready", loaded: ["c"] }).prepared("python")).toBe(false);
    expect(answer({ type: "ready" }).prepared("python")).toBe(true);
  });

  test("a frame that has not answered is not prepared for anything", () => {
    const { channel } = fakeChannel(() => undefined);
    expect(createRunner(channel).prepared("python")).toBe(false);
  });
});
