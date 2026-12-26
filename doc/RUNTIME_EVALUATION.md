# Runtime evaluation: Java, C++ and C#

Tested 26 December 2026. Question: can these languages run in the browser, offline, with no server? The tests used temporary copies outside this repository; none of the tools below is installed in the project yet.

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

Found by testing. The launcher does not do these yet; M2a adds them.

1. `'wasm-unsafe-eval'` in `script-src`. WebKit refuses to run WebAssembly without it.
2. The policy must name the app's address. Inside the sandbox, `'self'` does not match in Chromium or WebKit.
3. `blob:` in `worker-src`, because workers start from a blob.
4. `Access-Control-Allow-Origin` on runtime files, because the sandbox counts as a separate origin.
5. Classic workers that use `import()`. Chromium does not start module workers in the sandbox.

With these in place, code in the sandbox page could not reach `localStorage`, IndexedDB, the parent page or another website, in any of the three browsers. M2a must repeat this check from inside the worker, where learner code runs.

## Decisions

**C++: use `@yowasp/clang`, pinned to an exact version.**

- GitHub lists its repository as archived, so expect no fixes. `browsercc` is the fallback; it has not been run.
- Compile with `-fno-exceptions`. The course does not teach `try` and `catch`, and says so.
- Compile and link as two steps; the one-step command fails.
- Build the header cache at release time. It took 24 s, and it must use the same compiler and flags.

**C#: build a small host of our own from .NET and Roslyn.**

- WasmSharp shows the approach works, but it lacks `Console.ReadLine` and the plain `Sum()` on a list, loads a file from a public CDN, and needed 153 imports patched. The missing methods look like trimming. An untrimmed build should restore them, which M2b must prove.
- This needs the .NET SDK on the machine that builds a release. Learners do not need it.
- `csharp-wasm-runner` was rejected: it could not compile a record or a program without a class, and it reported success when compilation failed.

**Java: use `teavm-javac`, built from source or pinned by hash.** Never load it from teavm.org at run time.

- **Licence, to settle before release:** the repository has no licence file. A source file we checked has an Apache-2.0 header, but the result contains OpenJDK's compiler, which is normally GPL-2.0 with the Classpath Exception. Confirm the terms with the author, and include the notices and source they require.
- TeaVM supplies its own subset of the Java library, so every class a lesson uses must be tested.
