import { createRunner, frameChannel } from "../../runner/client";

type Runner = ReturnType<typeof createRunner>;

/**
 * Off screen but still laid out, at a size no device changes: a web check can ask for a style,
 * and styles can depend on the width.
 */
const OFF_SCREEN = "position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0";

let runner: Runner | undefined;
let frame: HTMLIFrameElement | undefined;
let preview: { runner: Runner; frame: HTMLIFrameElement } | undefined;

function create(host: HTMLElement, prepare: (frame: HTMLIFrameElement) => void) {
  const frame = document.createElement("iframe");
  // Never add allow-same-origin: learner code would reach saved progress.
  frame.setAttribute("sandbox", "allow-scripts");
  prepare(frame);
  host.append(frame);
  const runner = createRunner(frameChannel(frame));
  frame.src = "/runner/index.html";
  return { runner, frame };
}

/** One sandboxed frame for the whole visit, so Python stays loaded between lessons. */
export function getRunner() {
  if (runner) return runner;
  ({ runner, frame } = create(document.body, (frame) => {
    frame.style.cssText = OFF_SCREEN;
    frame.title = "Code runner";
    frame.tabIndex = -1;
    frame.inert = true;
    frame.setAttribute("aria-hidden", "true");
  }));
  return runner;
}

/** A second runner whose frame the learner sees: it shows their web page inside `host`. */
export function getPreview(host: HTMLElement) {
  if (preview && preview.frame.parentElement === host) return preview.runner;
  removePreview();
  preview = create(host, (frame) => {
    frame.title = "Page preview";
    frame.className = "block h-80 w-full rounded-panel border border-line bg-white";
  });
  return preview.runner;
}

export function removePreview() {
  preview?.runner.dispose();
  preview?.frame.remove();
  preview = undefined;
}

/** Stops what is running, without starting a runner just to do so. */
export function stopRunner() {
  runner?.stop();
  preview?.runner.stop();
}

/** Throws the frames away. Each loads its files once, so only a new one can try again. */
export function resetRunner() {
  runner?.dispose();
  frame?.remove();
  runner = undefined;
  removePreview();
}
