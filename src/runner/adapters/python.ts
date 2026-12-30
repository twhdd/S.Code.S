import type { PyodideAPI } from "pyodide";
import type { Adapter, Job, Outcome, Write } from "../protocol";

const MAIN = "main.py";

/** Runs inside Python. Returns the outcome as JSON so nothing has to be converted by hand. */
const HARNESS = `
import ast, builtins, importlib, io, json, os, shutil, sys, tempfile, traceback

_scodes_builtins = dict(builtins.__dict__)

sys.path.insert(0, "")  # Lets "import helper" find the lesson's other files.
_scodes_path = list(sys.path)
_scodes_streams = [(fd, mode, old.encoding, old.errors, old.line_buffering)
    for fd, mode, old in ((0, "r", sys.stdin), (1, "w", sys.stdout), (2, "w", sys.stderr))]
_scodes_folder = _scodes_out = _scodes_err = None

def _scodes_reset():
    """Undoes what the last run left behind, and returns a new empty folder for the next one."""
    global _scodes_folder, _scodes_out, _scodes_err
    old, _scodes_folder = _scodes_folder, tempfile.mkdtemp()
    os.chdir(_scodes_folder)
    if old:
        for name, module in list(sys.modules.items()):
            if str(getattr(module, "__file__", "")).startswith(old + "/"):
                del sys.modules[name]
        shutil.rmtree(old, ignore_errors=True)
    sys.path[:] = _scodes_path
    importlib.invalidate_caches()
    # New objects, because a run may have closed the old ones.
    sys.stdin, sys.stdout, sys.stderr = [
        io.TextIOWrapper(open(fd, mode + "b", closefd=False), encoding, errors, line_buffering=buffered)
        for fd, mode, encoding, errors, buffered in _scodes_streams]
    sys.__stdin__, sys.__stdout__, sys.__stderr__ = sys.stdin, sys.stdout, sys.stderr
    _scodes_out, _scodes_err = sys.stdout, sys.stderr
    return _scodes_folder

def _scodes_failed(status, line, message):
    return {"status": status, "diagnostics": [
        {"file": "main.py", "line": line or 1, "severity": "error", "message": message}]}

def _scodes_say(text):
    # The program may have closed or detached stderr, so the report goes to the real one then.
    try:
        print(text, file=_scodes_err, flush=True)
    except ValueError:
        print(text, file=open(2, "w", closefd=False), flush=True)

def _scodes_exited(error):
    # As in CPython, a text code is printed and the status is 1. Like the C# runner, a non-zero status is an error.
    code = error.code
    if not isinstance(code, int):
        _scodes_say(code)
        code = 1
    message = f"The program ended with code {code}."
    _scodes_say(message)
    frames = traceback.extract_tb(error.__traceback__)[1:]
    lines = [frame.lineno for frame in frames if frame.filename == "main.py"]
    return _scodes_failed("error", lines[-1] if lines else 1, message)

def _scodes_derived(nodes):
    # Names a print shows, and the functions each function calls, so a check can ask for them by scope.
    found = set()
    for node in nodes:
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print":
            found |= {f"Printed:{n.id}" for arg in node.args for n in ast.walk(arg) if isinstance(n, ast.Name)}
        if isinstance(node, ast.FunctionDef):
            found |= {f"In:{node.name}/Call:{n.func.id}" for n in ast.walk(node)
                      if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)}
    return found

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
        found = sorted({type(node).__name__ for node in nodes} | calls | _scodes_derived(nodes))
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
    except SystemExit as error:
        builtins.__dict__.update(_scodes_builtins)  # The report needs the real ones.
        if error.code not in (None, 0):
            outcome = _scodes_exited(error)
    except BaseException as error:
        builtins.__dict__.update(_scodes_builtins)  # The report needs the real ones.
        frames = traceback.extract_tb(error.__traceback__)[1:]
        lines = [frame.lineno for frame in frames if frame.filename == "main.py"]
        summary = "".join(traceback.format_exception_only(error)).strip()
        report = ["Traceback (most recent call last):\\n", *traceback.format_list(frames)] if frames else []
        report = "".join(report) + summary
        _scodes_say(report)
        outcome = _scodes_failed("error", lines[-1] if lines else 1, summary)
    finally:
        # A replaced built-in such as print must not reach the next run.
        builtins.__dict__.update(_scodes_builtins)
        for stream in (sys.stdout, sys.stderr, _scodes_out, _scodes_err):
            try:
                stream.flush()
            except Exception:
                pass  # The program closed or replaced it.
    return json.dumps(outcome)
`;

export function createPython(pyodide: PyodideAPI): Adapter {
  const globals = pyodide.toPy({});
  pyodide.runPython(HARNESS, { globals });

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

      const reset = globals.get("_scodes_reset");
      const folder: string = reset();
      reset.destroy();

      const others = Object.entries(job.files).filter(([name]) => name !== MAIN && /^\w+\.\w+$/.test(name));
      for (const [name, text] of others) pyodide.FS.writeFile(`${folder}/${name}`, text);

      const run = globals.get("_scodes_run");
      try {
        const source = job.files[MAIN] ?? "";
        const args = JSON.stringify(job.call?.args ?? []);
        return JSON.parse(run(source, Boolean(job.inspect), job.call?.function ?? "", args));
      } finally {
        run.destroy();
      }
    },
  };
}
