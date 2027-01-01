import { afterEach, describe, expect, test, vi } from "vitest";
import { choiceFor, recheckRunner, resetRunner, runnerFor, warmRunner } from "./runner";

afterEach(() => vi.unstubAllGlobals());

// C and C++ share the learner's agreement, so looking again for one must not leave the other's answer stale.
test("looking again for one compiler also looks again for the others", async () => {
  let granted = false;
  const compiler = (language: string) => ({ language, found: true, usable: granted, needsAgreement: !granted });
  const fetchCompilers = vi.fn(async () => Response.json({ compilers: [compiler("cpp"), compiler("c")] }));
  vi.stubGlobal("fetch", fetchCompilers);

  expect((await choiceFor("cpp")).via).toBe("browser");
  granted = true;
  await recheckRunner("c");

  expect((await choiceFor("cpp")).via).toBe("native");
  expect(fetchCompilers).toHaveBeenCalledTimes(3);
});

describe("warming the browser runtime", () => {
  /** A frame whose contents window is a stub, and the messages the page hears from it. */
  function stubFrame() {
    const window = { postMessage: vi.fn() };
    const frame = { contentWindow: window, remove: vi.fn(), setAttribute: vi.fn(), style: {}, tabIndex: 0, inert: false };
    const created: (typeof frame)[] = [];
    let heard: ((event: MessageEvent) => void) | undefined;
    vi.stubGlobal("document", {
      createElement: () => (created.push(frame), frame),
      body: { append: vi.fn() },
    });
    vi.stubGlobal("addEventListener", (type: string, listener: (event: MessageEvent) => void) => {
      if (type === "message") heard = listener;
    });
    vi.stubGlobal("removeEventListener", vi.fn());
    const answer = (data: object) => heard?.({ data, source: window } as unknown as MessageEvent);
    return { window, created, answer, frame };
  }

  afterEach(() => resetRunner());

  test("starts a Python runtime on the first edit, once the frame has answered", async () => {
    const { window, answer } = stubFrame();
    await warmRunner("python");
    expect(window.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: "warm" }), "*");
    answer({ type: "ready", loaded: ["python"] });
    await vi.waitFor(() => expect(window.postMessage).toHaveBeenCalledWith({ type: "warm", language: "python" }, "*"));
  });

  test("never warms Java, the web or JavaScript, which have no browser runtime to start early", async () => {
    const { created } = stubFrame();
    for (const language of ["java", "web", "javascript", "sql"] as const) await warmRunner(language);
    expect(created).toHaveLength(0);
  });

  test("a frame made only to warm is replaced by the first Run when it has not answered", async () => {
    const { created, frame } = stubFrame();
    await warmRunner("python");
    expect(created).toHaveLength(1);
    await runnerFor("python");
    expect(frame.remove).toHaveBeenCalled();
    expect(created).toHaveLength(2);
  });

  test("a frame that answered without the language's code is replaced by the first Run", async () => {
    const { created, answer, frame } = stubFrame();
    await warmRunner("python");
    answer({ type: "ready", loaded: ["c"] });
    await runnerFor("python");
    expect(frame.remove).toHaveBeenCalled();
    expect(created).toHaveLength(2);
  });

  test("a frame that answered with the language's code is kept for the first Run", async () => {
    const { created, answer, frame } = stubFrame();
    await warmRunner("python");
    answer({ type: "ready", loaded: ["python"] });
    await runnerFor("python");
    expect(frame.remove).not.toHaveBeenCalled();
    expect(created).toHaveLength(1);
  });
});
