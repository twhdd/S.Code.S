import { parse } from "acorn";
import type { Adapter, Diagnostic, Job, Outcome, Write } from "../protocol";
import { show } from "../show";

const FILE = "main.js";
/** `new Function` puts two lines of its own above the body. */
const WRAPPER_LINES = 2;

const AsyncFunction = async function () {}.constructor as FunctionConstructor;

function errorAt(line: number, message: string, column?: number): Diagnostic {
  return { file: FILE, line, column, severity: "error", message };
}

/** Every name inside what a `console.log` shows, as in `console.log(city)` or `console.log(`in ${city}`)`. */
function printedNamesIn(node: unknown, found: Set<string>) {
  if (Array.isArray(node)) node.forEach((child) => printedNamesIn(child, found));
  else if (node && typeof node === "object") {
    const { type, name, computed } = node as { type?: unknown; name?: unknown; computed?: unknown };
    if (type === "Identifier" && typeof name === "string") found.add(`Printed:${name}`);
    // The `city` in `user.city` or `{ city: 1 }` is a property name, not a variable.
    const propertyName = computed ? undefined : type === "MemberExpression" ? "property" : type === "Property" ? "key" : undefined;
    Object.entries(node).forEach(([key, child]) => {
      if (key !== propertyName) printedNamesIn(child, found);
    });
  }
}

function constructsIn(node: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(node)) node.forEach((child) => constructsIn(child, found));
  else if (node && typeof node === "object") {
    const { type, expressions, callee, arguments: args } = node as {
      type?: unknown;
      expressions?: unknown[];
      callee?: { type: string; name?: string; object?: { name?: string }; property?: { name?: string } };
      arguments?: unknown[];
    };
    if (typeof type === "string") found.add(type);
    // Backticks alone also make a TemplateLiteral.
    if (type === "TemplateLiteral" && expressions?.length) found.add("TemplateInterpolation");
    // Only calls by plain name, as in the Python adapter.
    if (type === "CallExpression" && callee?.type === "Identifier") found.add(`Call:${callee.name}`);
    const logs = callee?.type === "MemberExpression" && callee.object?.name === "console" && callee.property?.name === "log";
    if (type === "CallExpression" && logs) printedNamesIn(args, found);
    Object.values(node).forEach((child) => constructsIn(child, found));
  }
  return found;
}

/** Stands in for the timer functions so a program is not over while timers wait. */
function trackTimers(onError: (error: unknown) => void) {
  const original = { setTimeout, clearTimeout, setInterval, clearInterval };
  // Browsers reject these when called as methods of another object.
  const real = {
    setTimeout: original.setTimeout.bind(globalThis),
    clearTimeout: original.clearTimeout.bind(globalThis),
    setInterval: original.setInterval.bind(globalThis),
    clearInterval: original.clearInterval.bind(globalThis),
  };
  const pending = new Set<unknown>();
  let idle = () => {};
  // Checked again a moment later: code waiting on a timer may be about to set the next one.
  const settle = () => {
    if (pending.size === 0) real.setTimeout(() => pending.size === 0 && idle(), 10);
  };

  const run = (handler: unknown, args: unknown[]) => {
    try {
      if (typeof handler === "function") handler(...args);
    } catch (error) {
      onError(error);
    }
  };
  const clear = (realClear: (id: never) => void) => (id: unknown) => {
    realClear(id as never);
    pending.delete(id);
    settle();
  };

  Object.assign(globalThis, {
    setTimeout(handler: unknown, ms?: number, ...args: unknown[]) {
      const id: unknown = real.setTimeout(() => {
        run(handler, args);
        pending.delete(id);
        settle();
      }, ms);
      pending.add(id);
      return id;
    },
    setInterval(handler: unknown, ms?: number, ...args: unknown[]) {
      const id: unknown = real.setInterval(() => run(handler, args), ms);
      pending.add(id);
      return id;
    },
    clearTimeout: clear(real.clearTimeout),
    clearInterval: clear(real.clearInterval),
  });

  return {
    finished: () =>
      new Promise<void>((resolve) => {
        idle = resolve;
        settle();
      }),
    restore: () => void Object.assign(globalThis, original),
  };
}

async function execute(job: Job, write: Write): Promise<Outcome> {
  const source = job.files[FILE] ?? "";

  let tree: unknown;
  try {
    tree = parse(source, { ecmaVersion: "latest", allowAwaitOutsideFunction: true, locations: true });
  } catch (error) {
    const { message, loc } = error as Error & { loc?: { line: number; column: number } };
    write("stderr", `SyntaxError: ${message}\n`);
    return { status: "compile-error", diagnostics: [errorAt(loc?.line ?? 1, message, loc?.column)] };
  }
  if (job.inspect) return { status: "ok", diagnostics: [], constructs: [...constructsIn(tree)] };

  // What the block below adds in front of the program's first line.
  let shift = 0;
  // Inside a block "use strict" would do nothing, so it has to go in front.
  const strict = (tree as { body: { directive?: string }[] }).body.some((node) => node.directive === "use strict")
    ? '"use strict";'
    : "";

  const diagnostics: Diagnostic[] = [];
  const fail = (error: unknown) => {
    write("stderr", `${show(error)}\n`);
    const { stack, line, sourceURL } = (error ?? {}) as { stack?: string; line?: number; sourceURL?: string };
    const frame = /main\.js:(\d+):(\d+)/.exec(stack ?? "");
    if (frame) {
      const at = Number(frame[1]) - WRAPPER_LINES;
      // What goes in front of the program shifts its first line along.
      diagnostics.push(errorAt(at, show(error), Number(frame[2]) - (at === 1 ? shift : 0)));
    }
    // WebKit leaves the stack blank for this code but still records the line.
    else if (line && (!sourceURL || sourceURL === FILE)) diagnostics.push(errorAt(line - WRAPPER_LINES, show(error)));
    else diagnostics.push(errorAt(1, show(error)));
  };
  // A promise that fails with nobody waiting for it would otherwise pass unnoticed.
  const rejected = (event: Event) => {
    event.preventDefault();
    fail((event as PromiseRejectionEvent).reason);
  };

  const lines = job.stdin.replace(/\n$/, "").split("\n");
  const input = () => lines.shift() ?? "";
  const print = (stream: "stdout" | "stderr") => (...values: unknown[]) =>
    write(stream, `${values.map(show).join(" ")}\n`);
  const consoleForLearner = {
    log: print("stdout"),
    info: print("stdout"),
    debug: print("stdout"),
    table: print("stdout"),
    warn: print("stderr"),
    error: print("stderr"),
  };

  const name = job.call?.function ?? "";
  if (job.call && !/^[A-Za-z_$][\w$]*$/.test(name)) {
    write("stderr", `"${name}" is not a function name.\n`);
    return { status: "error", diagnostics };
  }
  const lookup = job.call ? `\n;return typeof ${name} === "function" ? ${name} : undefined;` : "";

  const timers = trackTimers(fail);
  let value: unknown;
  globalThis.addEventListener?.("unhandledrejection", rejected);
  try {
    const build = (open: string, close: string) =>
      new AsyncFunction("console", "input", "prompt", `${open}${source}${lookup}${close}\n//# sourceURL=${FILE}`);
    let program;
    try {
      program = build("", "");
    } catch {
      // The program declares "input" or another given name itself, which only a block allows. A block
      // is not the first choice because it rejects declaring one name twice.
      shift = strict.length + 1;
      program = build(`${strict}{`, "\n}");
    }
    const found = await program(consoleForLearner, input, input);
    if (job.call) {
      if (typeof found !== "function") throw new Error(`There is no function called "${name}".`);
      // A copy that can be sent in a message, keeping undefined, NaN and Infinity apart from null.
      value = structuredClone(await found(...job.call.args));
    }
    await timers.finished();
  } catch (error) {
    fail(error);
  } finally {
    globalThis.removeEventListener?.("unhandledrejection", rejected);
    timers.restore();
  }

  return { status: diagnostics.length ? "error" : "ok", diagnostics, value };
}

export const javascript: Adapter = { execute };
