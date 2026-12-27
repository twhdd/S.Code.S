import type { PyodideAPI } from "pyodide";
import type { Adapter, Job, Outcome, Write } from "../protocol";

const MAIN = "main.py";

/** Runs inside Python. Returns the outcome as JSON so nothing has to be converted by hand. */
const HARNESS = `
import ast, json, sys, traceback

def _scodes_failed(status, line, message):
    return {"status": status, "diagnostics": [
        {"file": "main.py", "line": line or 1, "severity": "error", "message": message}]}

def _scodes_run(source, inspect, name, args):
    try:
        tree = ast.parse(source, "main.py")
        code = compile(tree, "main.py", "exec")
    except SyntaxError as error:
        print("".join(traceback.format_exception_only(error)), end="", file=sys.stderr)
        return json.dumps(_scodes_failed("compile-error", error.lineno, f"{type(error).__name__}: {error.msg}"))
    if inspect:
        nodes = list(ast.walk(tree))
        calls = {f"Call:{n.func.id}" for n in nodes if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)}
        found = sorted({type(node).__name__ for node in nodes} | calls)
        return json.dumps({"status": "ok", "diagnostics": [], "constructs": found})

    outcome = {"status": "ok", "diagnostics": []}
    namespace = {"__name__": "__main__"}
    try:
        exec(code, namespace)
        if name:
            if not callable(namespace.get(name)):
                raise NameError(f'There is no function called "{name}".')
            value = namespace[name](*json.loads(args))
            try:
                outcome["value"] = json.loads(json.dumps(value, default=repr, allow_nan=False))
            except ValueError:
                # JSON has no infinity or NaN.
                outcome["value"] = repr(value)
    except SystemExit:
        pass
    except BaseException as error:
        frames = traceback.extract_tb(error.__traceback__)[1:]
        lines = [frame.lineno for frame in frames if frame.filename == "main.py"]
        summary = "".join(traceback.format_exception_only(error)).strip()
        report = ["Traceback (most recent call last):\\n", *traceback.format_list(frames)] if frames else []
        print("".join(report) + summary, file=sys.stderr)
        outcome = _scodes_failed("error", lines[-1] if lines else 1, summary)
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
    return json.dumps(outcome)
`;

export function createPython(pyodide: PyodideAPI): Adapter {
  const globals = pyodide.toPy({});
  pyodide.runPython(HARNESS, { globals });
  // Lets "import helper" find the lesson's other files.
  pyodide.runPython("import sys\nsys.path.insert(0, '.')", { globals: pyodide.toPy({}) });

  return {
    async execute(job: Job, write: Write): Promise<Outcome> {
      const decoders = { stdout: new TextDecoder(), stderr: new TextDecoder() };
      const sink = (stream: "stdout" | "stderr") => ({
        write(bytes: Uint8Array) {
          write(stream, decoders[stream].decode(bytes, { stream: true }));
          return bytes.length;
        },
      });
      pyodide.setStdout(sink("stdout"));
      pyodide.setStderr(sink("stderr"));
      const lines = job.stdin ? job.stdin.replace(/\n$/, "").split("\n") : [];
      pyodide.setStdin({ stdin: () => lines.shift() });

      const others = Object.entries(job.files).filter(([name]) => name !== MAIN && /^\w+\.\w+$/.test(name));
      for (const [name, text] of others) pyodide.FS.writeFile(name, text);

      const run = globals.get("_scodes_run");
      try {
        const source = job.files[MAIN] ?? "";
        const args = JSON.stringify(job.call?.args ?? []);
        return JSON.parse(run(source, Boolean(job.inspect), job.call?.function ?? "", args));
      } finally {
        run.destroy();
        for (const [name] of others) {
          pyodide.FS.unlink(name);
          pyodide.runPython(
            `import sys, importlib\nsys.modules.pop(${JSON.stringify(name.split(".")[0])}, None)\nimportlib.invalidate_caches()`,
            { globals: pyodide.toPy({}) },
          );
        }
      }
    },
  };
}
