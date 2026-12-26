/**
 * Shows a learner's page in a second sandboxed frame inside the runner frame.
 * The runner's policy (frame-src 'none') stops that page from navigating anywhere.
 */
import type { Job, Outcome, Write } from "../protocol";
import { guardLoops } from "./loopGuard";

/** Runs inside the learner's page before any of its scripts. */
const HARNESS = `(() => {
  const up = (message) => parent.postMessage({ preview: true, ...message }, "*");
  const show = (value) => { try { return typeof value === "string" ? value : JSON.stringify(value) ?? String(value); } catch { return String(value); } };
  for (const [name, stream] of [["log","stdout"],["info","stdout"],["debug","stdout"],["warn","stderr"],["error","stderr"]]) {
    console[name] = (...values) => up({ type: "out", stream, text: values.map(show).join(" ") + "\\n" });
  }
  let started = 0;
  window.__guard = () => {
    if (!started) { started = performance.now(); setTimeout(() => (started = 0)); }
    if (performance.now() - started > 4000) { up({ type: "stuck" }); throw new Error("A loop ran for too long."); }
  };
  const errors = [];
  addEventListener("error", (event) => {
    errors.push({ file: "script.js", line: event.lineno || 1, severity: "error", message: String(event.message) });
    up({ type: "out", stream: "stderr", text: String(event.message) + "\\n" });
  });
  addEventListener("load", () => setTimeout(() => {
    const value = QUERIES.map(({ selector, attribute, style }) => {
      let found = [];
      try { found = document.querySelectorAll(selector); } catch {}
      const first = found[0];
      return {
        count: found.length,
        text: first?.textContent ?? "",
        attribute: (attribute && first?.getAttribute(attribute)) ?? null,
        style: style && first ? getComputedStyle(first).getPropertyValue(style) : null,
      };
    });
    up({ type: "loaded", value, errors });
  }, 50));
})();`;

function constructsOf(job: Job): string[] {
  const page = new DOMParser().parseFromString(job.files["index.html"] ?? "", "text/html");
  const found = new Set<string>([...page.querySelectorAll("*")].map((element) => element.localName));
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(job.files["style.css"] ?? "");
  for (const rule of sheet.cssRules) {
    if (rule instanceof CSSStyleRule) for (const property of rule.style) found.add(property);
  }
  return [...found];
}

function buildPage(job: Job): string {
  const page = new DOMParser().parseFromString(job.files["index.html"] ?? "", "text/html");
  const element = (tag: string, text: string) => Object.assign(page.createElement(tag), { textContent: text });

  for (const script of page.querySelectorAll("script:not([src])")) {
    script.textContent = guardLoops(script.textContent ?? "");
  }
  // The lesson's files are put inline, where the page links them so the order stays the same.
  const link = page.querySelector('link[href="style.css"], link[href="./style.css"]');
  const style = element("style", job.files["style.css"] ?? "");
  if (link) link.replaceWith(style);
  else page.head.append(style);

  const tag = page.querySelector('script[src="script.js"], script[src="./script.js"]');
  const script = element("script", guardLoops(job.files["script.js"] ?? ""));
  // Inline scripts cannot be deferred, so a deferred one goes to the end of the page.
  const deferred = tag?.hasAttribute("defer") || tag?.getAttribute("type") === "module";
  if (tag && !deferred) tag.replaceWith(script);
  else {
    tag?.remove();
    page.body.append(script);
  }

  const queries = JSON.stringify(job.query ?? []).replaceAll("<", "\\u003c");
  page.head.prepend(element("script", HARNESS.replace("QUERIES", () => queries)));
  return `<!doctype html>${page.documentElement.outerHTML}`;
}

let shown: HTMLIFrameElement | null = null;
let stopListening = () => {};

/** Removes the page, so that a stopped or runaway one does not keep running. */
export function discardPreview() {
  stopListening();
  shown?.remove();
  shown = null;
}

export function runPreview(job: Job, write: Write, done: (outcome: Outcome) => void) {
  discardPreview();
  if (job.inspect) return done({ status: "ok", diagnostics: [], constructs: constructsOf(job) });

  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.title = "Your page";
  frame.style.cssText = "border:0;width:100%;height:100vh;background:#fff";
  let finished = false;

  const finish = (outcome: Outcome) => {
    if (!finished) done(outcome);
    finished = true;
  };
  const hear = ({ source, data }: MessageEvent) => {
    if (source !== frame.contentWindow || !data?.preview) return;
    if (data.type === "out") write(data.stream === "stderr" ? "stderr" : "stdout", String(data.text));
    else if (data.type === "stuck") finish({ status: "timeout", diagnostics: [] });
    else if (data.type === "loaded") {
      const diagnostics = Array.isArray(data.errors) ? data.errors : [];
      finish({ status: diagnostics.length ? "error" : "ok", diagnostics, value: data.value });
    }
  };
  addEventListener("message", hear);
  stopListening = () => removeEventListener("message", hear);

  frame.srcdoc = buildPage(job);
  document.body.style.margin = "0";
  document.body.append(frame);
  shown = frame;
}
