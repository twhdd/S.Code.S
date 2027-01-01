/**
 * Shows a learner's page in a second sandboxed frame inside the runner frame.
 * The runner's policy (frame-src 'none') stops that page from navigating anywhere.
 */
import type { Job, Outcome, Write } from "../protocol";
import { OUTPUT_LIMIT } from "../output";
import { show } from "../show";
import { guardLoops } from "./loopGuard";

/** Runs inside the learner's page before any of its scripts. */
const HARNESS = `(() => {
  // Taken before the learner's scripts run, which may reuse these names.
  const { parent, performance, setTimeout, getComputedStyle, Error, Set, Map, Number, JSON, String } = window;
  const up = (message) => parent.postMessage({ preview: true, ...message }, "*");
  const show = ${show};
  // WebRTC sends packets to any address a page names, and the runner's policy cannot stop it. Removing the
  // constructors stops this page's scripts; a frame the page builds runs its own copy, see the nested test.
  for (const name of ["RTCPeerConnection", "webkitRTCPeerConnection", "mozRTCPeerConnection"]) delete window[name];
  new MutationObserver((changes) => {
    for (const change of changes) for (const node of change.addedNodes) if (node.localName === "iframe") node.remove();
  }).observe(document, { childList: true, subtree: true });
  // The frame keeps the first OUTPUT_LIMIT characters, so once this page has sent more it sends nothing else.
  // The call that crosses the limit is still sent, so the frame still marks the output as cut.
  let left = ${OUTPUT_LIMIT};
  for (const [name, stream] of [["log","stdout"],["info","stdout"],["debug","stdout"],["warn","stderr"],["error","stderr"]]) {
    console[name] = (...values) => {
      if (left < 0) return;
      const text = values.map(show).join(" ") + "\\n";
      left -= text.length;
      up({ type: "out", stream, text });
    };
  }
  // The runner blocks leaving the page, and a blocked link would replace it with an error icon.
  // So a link to a part of the page only scrolls there, and any other link does nothing.
  addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented) return;
    const href = link.getAttribute("href");
    if (href.startsWith("javascript:")) return;
    event.preventDefault();
    if (href.startsWith("#")) (document.getElementById(href.slice(1)) ?? document.documentElement).scrollIntoView();
  });
  let started = 0;
  window.__guard = () => {
    if (!started) { started = performance.now(); setTimeout(() => (started = 0)); }
    if (performance.now() - started > 4000) { up({ type: "stuck" }); throw new Error("A loop ran for too long."); }
  };
  const errors = [];
  let hidden = false;
  addEventListener("error", (event) => {
    // WebKit reports errors in a sandboxed page as "Script error." with no line.
    if (!event.lineno) {
      hidden = true;
      up({ type: "out", stream: "stderr", text: "A script on the page has an error. This browser does not say where.\\n" });
      return;
    }
    // The browser counts lines in the page as built, so translate back to the learner's files.
    const at = SCRIPTS.filter((s) => event.lineno >= s.start && event.lineno <= s.end).pop();
    errors.push({
      file: at ? at.file : "index.html",
      line: at ? event.lineno - at.start + at.line : 1,
      severity: "error",
      message: String(event.message),
    });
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
    up({ type: "loaded", value, errors, hidden });
  }, 50));
})();`;

function constructsOf(job: Job): string[] {
  const page = new DOMParser().parseFromString(job.files["index.html"] ?? "", "text/html");
  const found = new Set<string>([...page.querySelectorAll("*")].map((element) => element.localName));
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(job.files["style.css"] ?? "");
  for (const rule of sheet.cssRules) {
    if (!(rule instanceof CSSStyleRule)) continue;
    // With its value too, for states no check can trigger: "outline: none" is not a visible outline.
    for (const property of rule.style) found.add(property).add(`${property}: ${rule.style.getPropertyValue(property)}`);
  }
  return [...found];
}

function buildPage(job: Job): string {
  const page = new DOMParser().parseFromString(job.files["index.html"] ?? "", "text/html");
  const element = (tag: string, text: string) => Object.assign(page.createElement(tag), { textContent: text });

  // Where each script came from, so that errors can name the learner's own file and line.
  const source = (job.files["index.html"] ?? "").replace(/\r\n?/g, "\n");
  let from = 0;
  for (const script of page.querySelectorAll("script:not([src])")) {
    const text = script.textContent ?? "";
    const found = source.indexOf(text, from);
    if (found >= 0) from = found + text.length;
    script.setAttribute("data-from", `index.html:${source.slice(0, Math.max(found, 0)).split("\n").length}`);
    script.textContent = guardLoops(text);
  }
  // Handlers written in the HTML, such as onclick, can loop for ever too. No line is added.
  for (const node of page.querySelectorAll("*")) {
    for (const { name, value } of node.attributes) {
      if (name.startsWith("on")) node.setAttribute(name, guardLoops(value));
    }
  }
  // The lesson's files are put inline, where the page links them so the order stays the same.
  const link = page.querySelector('link[href="style.css"], link[href="./style.css"]');
  const style = element("style", job.files["style.css"] ?? "");
  if (link) link.replaceWith(style);
  else page.head.append(style);

  const tag = page.querySelector('script[src="script.js"], script[src="./script.js"]');
  // A "</script>" inside a string would otherwise end the pasted script early.
  const code = guardLoops(job.files["script.js"] ?? "").replace(/<\/(script)/gi, "<\\/$1");
  const script = element("script", code);
  script.setAttribute("data-from", "script.js:1");
  // Inline scripts cannot be deferred, so a deferred one goes to the end of the page.
  const deferred = tag?.hasAttribute("defer") || tag?.getAttribute("type") === "module";
  if (tag && !deferred) tag.replaceWith(script);
  else {
    tag?.remove();
    page.body.append(script);
  }

  const queries = JSON.stringify(job.query ?? []).replaceAll("<", "\\u003c");
  page.head.prepend(element("script", HARNESS.replace("QUERIES", () => queries)));
  const html = `<!doctype html>${page.documentElement.outerHTML}`;
  const scripts = [...html.matchAll(/<script[^>]*data-from="([^":]+):(\d+)"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => {
    const start = html.slice(0, match.index).split("\n").length;
    return { file: match[1], line: Number(match[2]), start, end: start + match[3].split("\n").length - 1 };
  });
  // One line of JSON, so it does not move the lines just counted.
  return html.replace("SCRIPTS.filter", () => `${JSON.stringify(scripts)}.filter`);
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
  frame.style.cssText = "display:block;border:0;width:100%;height:100vh;background:#fff";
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
      const status = diagnostics.length || data.hidden ? "error" : "ok";
      finish({ status, diagnostics, value: data.value });
    }
  };
  addEventListener("message", hear);
  stopListening = () => removeEventListener("message", hear);

  frame.srcdoc = buildPage(job);
  document.body.style.margin = "0";
  document.body.append(frame);
  shown = frame;
}
