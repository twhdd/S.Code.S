import { afterEach, describe, expect, test, vi } from "vitest";
import type { Adapter, Job, WorkerMessage } from "../protocol";
import { serve } from "./serve";

afterEach(() => vi.unstubAllGlobals());

/** Runs one job through `serve` and returns the message types it sends after "ready". */
async function types(adapter: Adapter) {
  const sent: WorkerMessage[] = [];
  const scope = {
    postMessage: (message: WorkerMessage) => sent.push(message),
    onmessage: null as null | ((event: { data: Job }) => Promise<void>),
  };
  vi.stubGlobal("self", scope);
  serve(async () => adapter);
  await vi.waitFor(() => expect(scope.onmessage).not.toBeNull());
  await scope.onmessage!({ data: { language: "cpp", files: {}, stdin: "" } });
  return sent.slice(1).map((message) => message.type);
}

const ok = { status: "ok", diagnostics: [] } as const;

describe("serving an adapter", () => {
  test("says a program is running as soon as the job arrives", async () => {
    const adapter: Adapter = { execute: async () => ({ ...ok, diagnostics: [] }) };
    expect(await types(adapter)).toEqual(["running", "done"]);
  });

  test("says a compiled program is compiling until the adapter starts it", async () => {
    const adapter: Adapter = {
      compiles: true,
      execute: async (_job, write, started) => {
        started!();
        write("stdout", "hi");
        return { ...ok, diagnostics: [] };
      },
    };
    expect(await types(adapter)).toEqual(["compiling", "running", "out", "done"]);
  });

  test("never says running when compiling fails", async () => {
    const adapter: Adapter = {
      compiles: true,
      execute: async () => ({ status: "compile-error", diagnostics: [] }),
    };
    expect(await types(adapter)).toEqual(["compiling", "done"]);
  });
});
