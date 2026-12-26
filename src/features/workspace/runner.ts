import { createRunner, frameChannel } from "../../runner/client";

let runner: ReturnType<typeof createRunner> | undefined;
let frame: HTMLIFrameElement | undefined;

/** One sandboxed frame for the whole visit, so Python stays loaded between lessons. */
export function getRunner() {
  if (runner) return runner;
  frame = document.createElement("iframe");
  // Never add allow-same-origin: learner code would reach saved progress.
  frame.setAttribute("sandbox", "allow-scripts");
  frame.hidden = true;
  frame.title = "Code runner";
  document.body.append(frame);
  runner = createRunner(frameChannel(frame));
  frame.src = "/runner/index.html";
  return runner;
}

/** Stops what is running, without starting a runner just to do so. */
export const stopRunner = () => runner?.stop();

/** Throws the frame away. It loads its files once, so only a new one can try again. */
export function resetRunner() {
  frame?.remove();
  runner = undefined;
}
