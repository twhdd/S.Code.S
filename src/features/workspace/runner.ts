import { chooseRunner, NATIVE_LANGUAGES, NATIVE_ONLY, type Choice } from "../../runner/choice";
import { createRunner, frameChannel, localChannel } from "../../runner/client";
import type { Language } from "../../runner/protocol";

type Runner = ReturnType<typeof createRunner>;

/**
 * Off screen but still laid out, at a size no device changes: a web check can ask for a style,
 * and styles can depend on the width.
 */
const OFF_SCREEN = "position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0";

let runner: Runner | undefined;
let frame: HTMLIFrameElement | undefined;
let preview: { runner: Runner; frame: HTMLIFrameElement } | undefined;
/** The launcher's runner for the PC's compilers. It has no frame of its own. */
let native: Runner | undefined;
/** Each language's choice, looked up once per visit until someone asks again. */
const choices = new Map<Language, Promise<Choice>>();
/** Languages whose browser runtime a first edit starts. Java and web have none; JavaScript starts with its Run. */
const WARMED: Language[] = ["python", "c", "cpp", "csharp"];
/** True while the frame exists only because a warm load made it, and no Run has asked for it yet. */
let madeToWarm = false;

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

/** What this language runs with: the PC's compiler when the learner has one usable, else the browser. */
export function choiceFor(language: Language): Promise<Choice> {
  let choice = choices.get(language);
  if (!choice) {
    choice = chooseRunner(language);
    choices.set(language, choice);
  }
  return choice;
}

/**
 * Looks again, for after the learner allows a folder or installs a compiler. Every language is looked at
 * again, since C and C++ share one agreement and allowing or removing it through one changes the other.
 */
export function recheckRunner(language: Language): Promise<Choice> {
  choices.clear();
  return choiceFor(language);
}

/** The runner for this language, as `choiceFor` picks it. */
export async function runnerFor(language: Language): Promise<Runner> {
  if (!NATIVE_LANGUAGES.includes(language)) return browserRunner(language);
  if ((await choiceFor(language)).via === "browser") {
    // The browser has no Java runner, so it must not stand in for one.
    if (NATIVE_ONLY.includes(language)) throw new Error("Java runs only with a JDK on this PC.");
    return browserRunner(language);
  }
  native ??= createRunner(localChannel());
  return native;
}

/**
 * A frame that only a warm load made is replaced if it never answered, or lacks this language's code:
 * otherwise the Run would wait for an answer that cannot come, where a fresh frame would work.
 */
function browserRunner(language: Language) {
  if (madeToWarm) {
    madeToWarm = false;
    if (runner && !runner.prepared(language)) dropFrame();
  }
  return getRunner();
}

/** Starts the language's browser runtime before the learner runs anything. Does nothing for a PC's compiler. */
export async function warmRunner(language: Language) {
  if (!WARMED.includes(language) || (await choiceFor(language)).via !== "browser") return;
  const fresh = !runner;
  getRunner().warm(language);
  madeToWarm ||= fresh;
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
  native?.stop();
  preview?.runner.stop();
}

/** Throws the page frame away, so the next Run makes a new one. */
function dropFrame() {
  runner?.dispose();
  frame?.remove();
  runner = undefined;
  frame = undefined;
  madeToWarm = false;
}

/** Throws the frames away. Each loads its files once, so only a new one can try again. */
export function resetRunner() {
  dropFrame();
  native?.dispose();
  native = undefined;
  choices.clear();
  removePreview();
}
