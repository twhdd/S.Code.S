# Runtime evaluation: Java, C++ and C#

> Status (2026-12-30): Java was not run in the browser. It runs only with the PC's JDK, through the launcher (see [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md#native-compilers-windows)). The `teavm-javac` route below was not taken.

Tested 26 December 2026. Question: can these languages run in the browser, offline, with no server? The tests used temporary copies outside this repository; none of the tools below was installed in the project then. The C++ compiler has been since ([C++ in the app](#c-in-the-app-2026-12-27)), and so has .NET for C# ([C# in the app](#c-in-the-app-2026-12-28)); the Java tools have not.

## Result

| | C++ | C# | Java |
|---|---|---|---|
| Tool tested | `@yowasp/clang` 22.0.0-git20695-13 | `@wasmsharp/core` 0.10.2 (.NET with the Roslyn compiler) | `teavm-javac` (OpenJDK's compiler plus TeaVM) |
| Runs from our launcher | Tested | Tested, after patching | **Not tested**; ran on teavm.org only |
| Runs in the sandbox | Tested | Tested, after patching | **Not tested** |
| Chromium, Firefox, WebKit | Tested | Tested | Tested on teavm.org |
| Endless loop stopped, then runs again | Tested | Tested | **Not tested** |
| Compile errors give a location and message | Tested | Tested | Tested |
| Keyboard input | Works | Missing from this build | `Scanner` missing; `System.in` not tested |
| Exceptions | Do not link | Work | Work |
| Size | 104 MB, 27 MB compressed, plus a 19 MB header cache | 42 MB, 15 MB compressed | 6.7 MB |
| Licence | npm says ISC; LLVM's own terms also apply | Apache-2.0 | See below |

## Speed

| | C++ | C# |
|---|---|---|
| Runtime load | 0.6 to 1.5 s | 1.4 to 8.9 s |
| First program | 3 to 5 s | 4 to 9 s |
| Next programs | 1.1 to 1.5 s | 0.2 to 0.4 s |

Program times are from runs outside the sandbox. The sandbox runs had up to six browsers open at once and took up to 17 s for a first program. Treat that as a loaded computer, and measure again in M2b.

## What the sandbox needs

Found by testing. M2a added all of them; the policy is in `launcher/policy.mjs`.

1. `'wasm-unsafe-eval'` in `script-src`. WebKit refuses to run WebAssembly without it.
2. The policy must name the app's address. Inside the sandbox, `'self'` does not match in Chromium or WebKit.
3. `blob:` in `worker-src`, because workers start from a blob.
4. `Access-Control-Allow-Origin` on runtime files, because the sandbox counts as a separate origin.
5. Classic workers that use `import()`. Chromium does not start module workers in the sandbox.

With these in place, code in the sandbox page could not reach `localStorage`, IndexedDB, the parent page or another website, in any of the three browsers.

## M2a results

`e2e/runner-isolation.spec.ts` repeats that check from inside the worker, where learner code runs, in Chromium, Firefox and WebKit. A second local server stands for another website and received no requests, both through the launcher and from a host that sends no headers. The same probes do reach it from an unprotected page. A worker started from a blob therefore inherits a policy that the runner page adds in a `<meta>` tag, and that tag can be written at run time from the page's own address.

Python, JavaScript, SQL and HTML preview run this way.

| | Python (Pyodide 314.0.8) | SQL (sql.js 1.17.0) |
|---|---|---|
| Size | 13.5 MB, 6.4 MB compressed | 0.8 MB, 0.4 MB compressed |

The first Python run took 3.7 to 4.3 s from the launcher on the development computer, including loading Python; the next took under 0.1 s.

Two things that needed work:

- Pyodide 314 supports module workers only. The Python worker makes `importScripts` throw, which is how Pyodide recognises one, and loads `pyodide.mjs` with `import()`. A Pyodide upgrade can break this; the browser tests would show it.
- The app's policy forbids `eval`, so Zod runs with `jitless` set.

## Limits of the web preview

A learner's page runs scripts in a document, not a worker.

- Endless loops are stopped by adding a time check to every loop in `<script>` blocks, `script.js` and inline event attributes such as `onclick`. Loops in code that a script builds while running (`innerHTML`, `setTimeout` with a string) are not covered.
- **A page could reach the network through WebRTC.** Before the fix, a test saw UDP packets leave the preview in Chromium and Firefox, from a script in the page and from an `<iframe srcdoc>` it built; the policy directive `webrtc 'block'` was tried and neither browser enforced it. The preview now deletes the WebRTC constructors and removes any iframe added to the page, which `e2e/preview-network.spec.ts` checks with a UDP listener on the computer's address (it sees packets without the fix). WebKit had no WebRTC in the test runs, so nothing is claimed for it beyond that. Workers have none in any browser, so Python, JavaScript and SQL programs are unaffected. The page cannot read saved progress, so only its own contents and what is typed into it could leave.
- WebKit reports an error in the page as "Script error." with no line, so the runner says there is an error without saying where.

## Decisions

**C++: use `@yowasp/clang`, pinned to an exact version.**

- GitHub lists its repository as archived, so expect no fixes. `browsercc` is the fallback; it has not been run.
- Compile with `-fno-exceptions`. The course does not teach `try` and `catch`, and says so.
- Compile and link as two steps; the one-step command fails.
- Build the header cache at release time. It took 24 s, and it must use the same compiler and flags.

**C#: build a small host of our own from .NET and Roslyn.**

- WasmSharp shows the approach works, but it lacks `Console.ReadLine` and the plain `Sum()` on a list, loads a file from a public CDN, and needed 153 imports patched. The missing methods look like trimming. The untrimmed build restored both ([C# in the app](#c-in-the-app-2026-12-28)).
- This needs the .NET SDK on the machine that builds a release. Learners do not need it.
- `csharp-wasm-runner` was rejected: it could not compile a record or a program without a class, and it reported success when compilation failed.

**Java: use `teavm-javac`, built from source or pinned by hash.** Never load it from teavm.org at run time.

- **Licence, to settle before release:** the repository has no licence file. A source file we checked has an Apache-2.0 header, but the result contains OpenJDK's compiler, which is normally GPL-2.0 with the Classpath Exception. Confirm the terms with the author, and include the notices and source they require.
- TeaVM supplies its own subset of the Java library, so every class a lesson uses must be tested.

## C++ in the app (2026-12-27)

Measured on the development machine, served by the launcher on the same computer, one run each.
The first run includes starting the compiler; a slower connection adds its download on top.
The program includes `iostream`, `vector` and `string`.

| Browser | First run | Changed program | Same program again |
|---|---|---|---|
| Chromium | 2.6 s | 1.0 s | under 0.1 s |
| Firefox | 3.4 s | 0.9 s | under 0.1 s |
| WebKit | 2.7 s | 0.8 s | under 0.1 s |

The C++ files add about 124 MB to the build: the compiler, its libraries and the precompiled headers.

## C# in the app (2026-12-28)

Built as decided above: our own host from .NET 10 and Roslyn, in `runtimes/csharp`, untrimmed.
Keyboard input works through `Console.SetIn`. It adds about 37 MB to the build and takes about 4 s to
start. The course's solutions, starters, wrong answers and whole-program examples passed on it.
