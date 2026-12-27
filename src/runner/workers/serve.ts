import { createOutput } from "../output";
import type { Adapter, Job, Outcome, WorkerMessage } from "../protocol";

/** Loads a language inside a worker, then runs the jobs the runner frame sends. */
export function serve(load: () => Promise<Adapter>) {
  // Kept before learner code can replace it.
  const post = self.postMessage.bind(self);
  const send = (message: WorkerMessage) => post(message);

  load().then(
    (adapter) => {
      self.onmessage = async ({ data }: MessageEvent<Job>) => {
        const output = createOutput();
        const started = () => send({ type: "running" });
        if (adapter.compiles) send({ type: "compiling" });
        else started();
        let outcome: Outcome;
        let cut = false;
        try {
          outcome = await adapter.execute(data, (stream, text) => {
            const kept = output.write(stream, text);
            if (kept) send({ type: "out", stream, text: kept });
            if (!cut && kept.length < text.length) {
              cut = true;
              send({ type: "truncated" });
            }
          }, started);
        } catch (error) {
          send({ type: "out", stream: "stderr", text: `${String(error)}\n` });
          outcome = { status: "error", diagnostics: [] };
        }
        const truncated = output.read().truncated || outcome.truncated;
        send({ type: "done", outcome: { ...outcome, truncated } });
      };
      send({ type: "ready" });
    },
    (error) => send({ type: "load-failed", message: String(error) }),
  );
}
