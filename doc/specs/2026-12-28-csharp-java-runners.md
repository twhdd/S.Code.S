# Design: browser runners for C# and Java

Date: 2026-12-28. Research only. Nothing was downloaded, installed or added to the project, and no other file was changed.

Every factual claim names its source. "Unverified" means the source was read and did not settle the question, or it was not read at all. Sources are the URLs fetched on this date. A few came from search snippets and are marked.

## Summary

- **C#: build our own host from .NET and Roslyn.** Source shows `Console.SetIn(reader)` stores the reader and `Console.ReadLine()` reads it, so input through `SetIn` is expected to work in the browser, although the docs mark the members as browser-unsupported. The M2b spike must confirm it.
- **Java: teavm-javac, built from a pinned commit, is still the best candidate, with two blockers.** (1) TeaVM's `System.in` is a stream whose `read()` always throws end-of-file, and there is no `setIn`, so learner input cannot reach the program as shipped. (2) The project has no LICENSE file (an open issue asks for one), and the OpenJDK compiler is under GPLv2 with the Classpath Exception.
- **Owner approvals:** C# in section 2.2 and Java in section 3.5, with exact versions and hashes where they were published.

## 1. Context

- .NET 10 is the current LTS: support ends 14 November 2028. .NET 11 is STS, with the same end date. Latest .NET 10 SDK is 10.0.405, and the latest runtime is 10.0.16, released 8 December 2026. Source: https://builds.dotnet.microsoft.com/dotnet/release-metadata/10.0/releases.json (read: `latest-sdk`, `latest-release`, `eol-date`, `release-type: lts`). .NET 8 and 9 are out of support as of 10 November 2026 (https://dotnet.microsoft.com/en-us/download/dotnet).

## 2. C#

### 2.1 Host design

Our host is a small .NET program, published for `browser-wasm`, loaded in a worker by the same pattern as `src/runner/workers/cpp.ts`.

1. **Compile.** Roslyn (`Microsoft.CodeAnalysis.CSharp`) compiles `Program.cs` in memory. The browser has no real disk, so the base class library's reference assemblies are shipped as bytes and passed as in-memory references. Emscripten, the toolchain beneath browser-wasm, normally provides an in-memory file system, so file lessons may also work (**unverified**; see threat 4).
2. **Diagnostics.** `Emit` diagnostics carry line and column, matching `Diagnostic` in `src/runner/protocol.ts`.
3. **Run.** Emitted IL is loaded with `Assembly.Load(byte[])` and `Main` is called by reflection. Whether `Assembly.Load(byte[])` works on browser-wasm is **unverified**; the spike must cover it.
4. **Output.** `Console.Out` is replaced by a writer that calls `write(stream, text)`, as `runProgram` does for C++.
5. **Input.** Source read on 28 December 2026 (https://raw.githubusercontent.com/dotnet/runtime/main/src/libraries/System.Console/src/System/Console.cs):
   - `In` returns `Volatile.Read(ref s_in) ?? EnsureInitialized()`. The default reader is created only when `s_in` is still null.
   - `ReadLine()` is `return In.ReadLine();`.
   - `SetIn(newIn)` checks for null, wraps the reader with `SyncTextReader`, and stores it in `s_in`. It makes no `ConsolePal` call.
   - The default path calls `ConsolePal.GetOrCreateReader()`, which throws `PlatformNotSupportedException` in browser-wasm (https://raw.githubusercontent.com/dotnet/runtime/main/src/libraries/System.Console/src/System/ConsolePal.Browser.cs).
   - So `Console.SetIn(new StringReader(input))` followed by `Console.ReadLine()` should not reach the throw. The API docs still carry `UnsupportedOSPlatform("browser")` on `In`, `ReadLine` and `SetIn` (https://learn.microsoft.com/en-us/dotnet/api/system.console.readline ; https://learn.microsoft.com/en-us/dotnet/api/system.console.setin). The attribute is an analyzer signal. Learner code is compiled by our host, so the analyzer does not run on it. A search snippet of an F# issue reports the `SetIn` route working (https://github.com/dotnet/fsharp/issues/16881, not fetched; **unverified**).
   - **Decision for M2b:** run `SetIn(StringReader)` then `ReadLine()` in a browser-wasm build, in Chromium, Firefox and WebKit.
6. **Trimming.** `PublishTrimmed` applies to self-contained publish; the docs say trimming "is *only* available to applications that are published self-contained" (https://learn.microsoft.com/en-us/dotnet/core/deploying/trimming/trim-self-contained). Blazor docs: publishing Release runs IL linking to reduce size, and AOT does not trim managed DLLs (https://learn.microsoft.com/en-us/aspnet/core/blazor/webassembly-build-tools-and-aot). Whether trimming removes `Console.ReadLine` or breaks the reflection that the host needs is **unverified**. Build trimmed and untrimmed and compare.
7. **Stop.** The frame terminates the worker and starts a new one, as `discard` in `src/runner/frame.ts` does. Whether that frees the wasm memory is **unverified**.
8. **Memory.** wasm32 allows up to 4 GB; `cpp.ts` caps at 256 MB. No .NET cap is documented (**unverified**). Measure peak memory of an allocating loop.
9. **Size and speed.** From our local evaluation (`doc/RUNTIME_EVALUATION.md`, not the web): WasmSharp build 42 MB, 15 MB compressed; runtime load 1.4 to 8.9 s; first program 4 to 9 s. Our build must be measured.

### 2.2 Install list for owner approval (C#)

Nothing is downloaded. Versions are the ones the sources show. Hashes are listed where published.

| # | Item | Version | Licence | Used at | Source | Size |
|---|---|---|---|---|---|---|
| 1 | .NET SDK 10, Windows x64 | **10.0.405** (latest per releases.json) | MIT (not fetched; **unverified**) | Build machine and CI only | releases.json above; winget manifest https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/m/Microsoft/DotNet/SDK/10/10.0.405 | Installer size not published in sources read |
| 1a | Installer SHA-256, x64 | `B639EE719D2131C4FCF14B6A23113274EA77DC314B6067ECFE605628BDC64047` (URL: `download.microsoft.com/download/d871daa4-.../dotnet-sdk-10.0.405-win-x64.exe`) | n/a | n/a | winget `Microsoft.DotNet.SDK.10.installer.yaml` 10.0.405 | n/a |
| 2 | `wasm-tools` workload | Installed for the SDK in use | Microsoft (MIT, **unverified**) | Build machine and CI | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-workload-install ; https://learn.microsoft.com/en-us/aspnet/core/blazor/webassembly-build-tools-and-aot (Emscripten toolchain; Python bundled on Windows) | Not published; whether non-AOT publish needs it is **unverified** |
| 3 | `Microsoft.CodeAnalysis.CSharp` | **5.13.0** (last updated 14 Dec 2026) | MIT | Shipped in the runner (compiler) | https://www.nuget.org/packages/Microsoft.CodeAnalysis.CSharp | 11.82 MB nupkg |
| 4 | `Microsoft.CodeAnalysis.Common` | **5.13.0** (last updated 14 Dec 2026) | MIT | Shipped in the runner (dependency of item 3) | https://www.nuget.org/packages/Microsoft.CodeAnalysis.Common | 4.95 MB nupkg |
| 5 | `Microsoft.NETCore.App.Ref` (reference assemblies) | NuGet shows **11.0.1** as latest; **pin the 10.0.x that matches the host's `net10.0` target** (exact patch not fetched; **unverified**) | MIT | Shipped in the runner, so learner code compiles against the base class library | https://www.nuget.org/packages/Microsoft.NETCore.App.Ref | 7.69 MB (latest) |
| 6 | `Microsoft.NETCore.App.Runtime.Mono.browser-wasm` (runtime pack) | Same rule as item 5 (latest shown 11.0.1; pin the 10.0.x patch) | MIT | Shipped in the runner | https://www.nuget.org/packages/Microsoft.NETCore.App.Runtime.Mono.browser-wasm | 24.19 MB (latest) |
| 7 | `Microsoft.NET.ILLink.Tasks` (trimmer) | Same rule (latest 11.0.1) | MIT | Build time, only if trimming is used | https://www.nuget.org/packages/Microsoft.NET.ILLink.Tasks | 1.48 MB (latest) |

**Windows install command** (winget manifest for 10.0.405 exists; use the exact version):

```
winget install --id Microsoft.DotNet.SDK.10 --exact --version 10.0.405
```

Versions 10.0.404 and 10.0.302 are also in the winget listing; the third-party 10.0.302 pin in one search snippet should not be used. Source: https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/m/Microsoft/DotNet/SDK/10 .

Then, in an administrative shell: `dotnet workload install wasm-tools` (https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-workload-install).

**CI (GitHub Actions):** `actions/setup-dotnet` with `dotnet-version: '10.0.x'`, plus `workloads: wasm-tools`. The README confirms the version syntax and the `workloads` input, and that NuGet caching needs `packages.lock.json` (https://github.com/actions/setup-dotnet). Pin the action tag when adding it.

**Notices:** `tools/entries.mjs` is shared with "the notices test, which checks what goes into them" (read locally). The new bundles need their licence notices added there. The test file was not read.

### 2.3 Integration plan (C#)

Follows the C++ pattern. `csharp` is already a `Language` in `src/runner/protocol.ts`, and `mainFile("csharp")` is `Program.cs`.

Add:
- `src/runner/adapters/csharp.ts`: `createCsharp(...)`, returning `{ compiles: true, execute(job, write, started) }`. Compiles with Roslyn, reports diagnostics, then runs `Main` with the output writer and `SetIn` input.
- `src/runner/workers/csharp.ts`: `serve(async () => createCsharp(...))`, loading the host bundle from `${BASE}csharp/`, as `cpp.ts` loads `${BASE}cpp/bundle.js`.
- `runner-csharp/` (new, outside `src/`): `Host.csproj` and `Host.cs`.
- `tools/build-csharp-host.mjs` (new): runs `dotnet publish -c Release -r browser-wasm` on the host and copies the output to `public/runner/csharp/`.

Change:
- `src/runner/frame.ts`: add `csharp: "csharp.worker.js"` to `WORKERS`.
- `tools/entries.mjs`: add `"csharp.worker": "src/runner/workers/csharp.ts"`. Read locally: this file lists the runner's esbuild entries.
- `tools/build-runner.mjs`: call the C# build script before the static copy.
- `launcher/policy.mjs`: no change expected. The policy already allows `'wasm-unsafe-eval'`, `'unsafe-eval'` and `blob:` workers. Whether the .NET runtime needs more under `connect-src` is **unverified**.
- `e2e/runner-isolation.spec.ts`: add the C# worker to the isolation probes.
- `.github/workflows/ci.yml` (read locally): the `browsers` job runs `npm run build`, which will need `setup-dotnet` with `wasm-tools` before it. The `checks` job runs `npm test`, and `drafts.test.ts` already skips where no compiler is named.

### 2.4 First tests after installing

1. `dotnet --version` prints 10.0.405; `dotnet workload list` shows `wasm-tools`.
2. Spike (outside the repository): `Console.SetIn(new StringReader("3\n4\n"))`, then two `ReadLine` calls, in a browser-wasm build, in Chromium, Firefox and WebKit.
3. Spike: Roslyn compiles `Console.WriteLine("hi");`, and a syntax error gives a line and column.
4. Spike: an endless loop is stopped by terminating the worker, and the next run works.
5. Spike: peak memory of an allocating loop; trimmed and untrimmed builds compared on size and on `ReadLine`.
6. `drafts.test.ts` stays green.

## 3. Java

### 3.1 Options

| Option | Offline | Browser | Size | Input | Maintenance | Licence |
|---|---|---|---|---|---|---|
| **teavm-javac**, built from source at a pinned commit | Yes | One WebAssembly module holds javac and TeaVM (README: "two compilers in one WebAssembly module"). Output is Wasm GC (inferred from issue titles #28 and PR #29). Floor: Chrome 119, Firefox 120, Safari 18.2 | 6.7 MB (our local test, not web) | Blocked as shipped (section 3.4) | Last commit 2026-11-22 ("Switch to stable TeaVM version"); not archived | Project: Apache-2.0 claimed by README; no LICENSE file (issue #22, open). OpenJDK parts: GPLv2 with Classpath Exception |
| Khan/teavm-javac (fork) | Same code | Same | Not stated | Same | **Archived** by its owner on 5 December 2018 (https://github.com/Khan/teavm-javac) | Reject |
| TeaVM alone | Yes | Yes | Not measured | Same as TeaVM's stream | Latest release 0.17.0 (22 Nov, year not shown), 0.16.0 (2 Oct) (https://github.com/konsoletyper/teavm/releases) | Apache-2.0 (https://github.com/konsoletyper/teavm/blob/master/LICENSE) |
| CheerpJ | Self-hosting needs a paid licence | Chrome, Edge, Firefox, Safari | Not published | Not checked | Active | Free only from its CDN; "Bundling or self-hosting the runtime counts as redistribution." Self-hosting: £5,000 a year (Small Business). Source: https://cheerpj.com/licensing/ |

**Recommendation:** teavm-javac, built from source at commit `b89345ad7448692ca06fc5e77dfef96eccdbea88` (2026-11-22; from https://api.github.com/repos/konsoletyper/teavm-javac/commits?per_page=1), with the bundle's hash recorded. Do not take it until the two blockers are settled (3.4 and 3.5). Reject TeaVM alone: it would need a separate javac at build time, which was not evaluated. Reject CheerpJ: offline use needs the paid licence.

Build (README): Java 21 required; `./gradlew :compiler:build` produces `compiler/build/distributions/dist.zip` (https://raw.githubusercontent.com/konsoletyper/teavm-javac/master/README.md). The root `gradle.properties` names no TeaVM version (its only version line is the Apache licence header; https://raw.githubusercontent.com/konsoletyper/teavm-javac/master/gradle.properties). The TeaVM version the build uses is **unverified**; find it in the Gradle build files before approval.

### 3.2 Licensing: what is settled and what is not

**Settled:**
- TeaVM: Apache License 2.0 (https://github.com/konsoletyper/teavm/blob/master/LICENSE).
- teavm-javac README: "This project is licensed under the Apache License 2.0" and "This project uses components from the OpenJDK project, which is licensed under the GNU General Public License v2 with the Classpath Exception" (https://raw.githubusercontent.com/konsoletyper/teavm-javac/master/README.md).
- **No LICENSE file.** The root listing has `.gitignore`, `.idea`, `README.md`, `compiler`, `config`, `gradle.properties`, `gradle`, `gradlew`, `gradlew.bat`, `javac`, `settings.gradle`, `ui`, `worker`. There is no LICENSE, LICENSE.txt, COPYING or NOTICE (https://api.github.com/repos/konsoletyper/teavm-javac/contents). Open issue #22, "Please add a LICENSE file at the repository root", is still open (https://api.github.com/repos/konsoletyper/teavm-javac/issues?state=all&per_page=30). Our earlier note that the repository has no licence file is confirmed.
- **javac's file header**: `com/sun/tools/javac/main/Main.java` in OpenJDK says: "This code is free software; you can redistribute it and/or modify it under the terms of the GNU General Public License version 2 only ... Oracle designates this particular file as subject to the 'Classpath' exception" (https://raw.githubusercontent.com/openjdk/jdk/master/src/jdk.compiler/share/classes/com/sun/tools/javac/main/Main.java). So the compiler's source files are under GPLv2 with the Classpath Exception, file by file.
- **The exception's wording** (OpenJDK LICENSE, https://raw.githubusercontent.com/openjdk/jdk/master/LICENSE): it opens "As a special exception, the copyright holders of this library give you permission to link this library with independent modules..." and says the combined executable can carry the licence of the user's choice, provided each linked module's licence is met. The full text was not quoted (length limits). A paraphrase, not a verbatim quote.

**Unsettled (questions for the owner, and for the teavm-javac author):**
1. Is the shipped bundle, javac compiled to WebAssembly plus TeaVM, a "combined work" under the Classpath Exception, or a GPLv2 derivative of javac? The exception covers linking with independent modules. Whether it also relieves the duty to provide the corresponding source and licence text when the compiled javac is distributed is **unsettled**. Only a licensing opinion can settle it.
2. Will the author add a LICENSE file (issue #22) and confirm that the Apache-2.0 statement does not cover the OpenJDK parts?
3. Does any TeaVM classlib file in the build carry a licence other than Apache-2.0? **Unverified**: not checked file by file.

**Draft message to the teavm-javac author (do not send):**

> Subject: Licence of teavm-javac builds
>
> Hello,
>
> We are considering teavm-javac for an offline learning app. Your README says the project is Apache-2.0 and that it uses OpenJDK components under GPLv2 with the Classpath Exception. The repository has no LICENSE file, and issue #22 asks for one. Could you confirm: (1) whether a LICENSE file is planned, and whether it will say which parts of the built output are Apache-2.0 and which are GPLv2 with the Classpath Exception; (2) whether the bundle we would build contains any TeaVM class library file under a licence other than Apache-2.0; (3) which commit you consider stable for use. We will include the notices and source offers your answer requires.
>
> Thank you,
> [name]

**Who to ask:** the repository owner of konsoletyper/teavm-javac for points 1 to 3; and whoever in the owner's organisation handles licensing for the Classpath Exception question (point 1 above).

### 3.3 TeaVM class library: what the source shows

Method-level checks were made against the raw TeaVM source (master). The TeaVM classlib lives under `classlib/src/main/java/org/teavm/classlib/`. The package percentages from TeaVM's report (https://teavm.org/jcl-report/recent/jcl.html, no version or date) are context only: java.util 62% full, java.io 46%, java.lang 50%, java.util.stream 20%, java.util.function 100%.

| Feature | Status | Evidence |
|---|---|---|
| `System.in` | **missing (as shipped)**, see 3.4 | `TSystem.in()` returns `TConsoleInputStream`; its `read()` always throws `TEOFException` (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/lang/TSystem.java ; https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/lang/TConsoleInputStream.java). `TSystem` has no `setIn`. |
| `BufferedReader` | supported (class exists) | `TBufferedReader.java` (java.io listing). Works only with a readable stream, so it is blocked by `System.in` as shipped. |
| `InputStreamReader` | supported (class exists) | `TInputStreamReader.java`. Same limit. |
| `Scanner` | **missing** | `TScanner.java` returns 404 on master (https://api.github.com/repos/konsoletyper/teavm/contents/classlib/src/main/java/org/teavm/classlib/java/util/TScanner.java) |
| `String.format` | supported | `TString.format(String, Object...)` returns `new TFormatter().format(...)` (real body; https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/lang/TString.java). `TFormatter` exists. |
| `String.join` | supported | Both overloads have real bodies (same file). |
| Records | partial (could not confirm) | `TRecord.java` exists. `record` is a javac feature. Generated `toString`, `equals` and `hashCode` use `invokedynamic` (`ObjectMethods`); TeaVM's handling is **unverified**. |
| Enums | supported (class exists) | `TEnum.java` exists. |
| Switch expressions | could not confirm | javac feature; runs through TeaVM's bytecode path. Not tested. |
| Lambdas | could not confirm | Compile to `invokedynamic` (`LambdaMetafactory`). TeaVM support **unverified**. |
| `Arrays.stream` | supported | `TArrays.stream(int[])` and `stream(T[])` have real bodies (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/util/TArrays.java). |
| `Stream` `filter`, `map`, `mapToInt`, `collect` | declared; implementation **could not confirm** | `TStream.java` declares them as abstract interface methods (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/util/stream/TStream.java). `toList` is a default method with a body. The implementing classes were not checked. |
| `Collectors.joining`, `Collectors.toList` | supported | Real bodies, including the three-argument `joining` (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/util/stream/TCollectors.java). |
| `ArrayList`, `HashMap` | supported (classes exist) | `TArrayList.java`, `THashMap.java`. |
| `TreeMap` | supported for top-level methods | `TTreeMap.lowerKey`, `floorKey`, `ceilingKey` have real bodies. Stubs that return `null` exist only in the inner `MapView` class (`lowerEntry`, `lowerKey`, `floorKey`, `ceilingKey` and the higher forms), with `// TODO: implement` (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/util/TTreeMap.java). Lessons must not use navigable views. |
| `FileWriter`, `FileReader` | supported in principle; **spike** | `TFileWriter` opens `new FileOutputStream(...)` (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/io/TFileWriter.java). That reaches `TFileOutputStream`, which uses `VirtualFile` and its accessor. `VirtualFileSystemProvider.getInstance()` creates an in-memory file system if none is set (https://raw.githubusercontent.com/konsoletyper/teavm/master/core/src/main/java/org/teavm/runtime/fs/VirtualFileSystemProvider.java). So file lessons are likely to work without a host file system. `TFileReader` not checked. |
| `Math` | supported (class exists) | `TMath.java`. |
| `Integer.parseInt` | supported | Real body delegating to `parseInt(s, 10)`. It throws TeaVM's `TNumberFormatException`, not `java.lang.NumberFormatException` (https://raw.githubusercontent.com/konsoletyper/teavm/master/classlib/src/main/java/org/teavm/classlib/java/lang/TInteger.java). Whether a learner's `catch (NumberFormatException e)` works is **unverified**. |
| `StringBuilder` | supported (class exists) | `TStringBuilder.java`. |
| Custom exceptions | supported (base class exists) | `TRuntimeException.java`. Unverified at run time. |
| Interfaces, generics | supported by the compiler | Erased bytecode. Not run in our sandbox. |
| `Locale`, `Optional` | supported (classes exist) | `TLocale.java`, `TOptional.java`. |
| `java.util.function` | supported | 100% fully implemented in TeaVM's report. |

### 3.4 Blocker: learner input in the Java runner

The README gives no runtime input route. The compiled program is run through its `main` export with an empty argument array (https://raw.githubusercontent.com/konsoletyper/teavm-javac/master/README.md). `System.in` is backed by `TConsoleInputStream`, whose `read()` throws end-of-file. `TSystem` has no `setIn`. `TConsole.java` is empty, and `impl/console/Console.java` writes output only (https://api.github.com/repos/konsoletyper/teavm/contents/classlib/src/main/java/org/teavm/classlib/impl/console). So every Java lesson that reads input (from lesson 4 on, "read-input") gets end-of-file as shipped.

Possible routes, all **unverified**:
- A TeaVM class transformer that replaces `TConsoleInputStream.read()` with a host-supplied buffer. TeaVM has a precedent: `VirtualFileSystemProviderTransformer` in the core runtime.
- teavm-javac's PR #30 ("Let embedders add javac and TeaVM plugins", closed) may offer a plugin hook. What it provides was not read.
- Fork the TeaVM classlib (Apache-2.0 allows it), which adds maintenance.

This is the first Java spike, before any other work.

### 3.5 Approval list (Java)

Nothing is downloaded. Hashes were not published for teavm-javac; the commit SHA is the pin.

| # | Item | Version or pin | Source | Notes |
|---|---|---|---|---|
| 1 | teavm-javac source | Commit **`b89345ad7448692ca06fc5e77dfef96eccdbea88`** (2026-11-22) | https://api.github.com/repos/konsoletyper/teavm-javac/commits?per_page=1 | Only after the licence and input blockers are settled. Record the SHA-256 of the built `dist.zip` |
| 2 | Gradle wrapper | As pinned in the repo | Included in the repo | Build time only |
| 3 | Java 25 JDK (the README says 21, but `settings.gradle` sets 25) | 25, version to be pinned | `settings.gradle` | Build time only |
| 4 | TeaVM | Version named in the Gradle build (**unverified**; not in `gradle.properties`) | https://github.com/konsoletyper/teavm/releases (0.17.0 latest) | Apache-2.0 |

No runtime download from teavm.org or any CDN. Build from source, verify the hash, and ship from `public/runner/`.

### 3.6 Integration plan (Java)

Add:
- `tools/build-java-compiler.mjs`: clones at the pinned commit, runs `./gradlew :compiler:build`, verifies the SHA-256 of `dist.zip`, unpacks it into `public/runner/java/`.
- `src/runner/adapters/java.ts`: `createJava(...)`, `compiles: true`. Compiles `Main.java` in the browser with `--release 17`, reports diagnostics, runs the module's `main` export, and supplies input by the route chosen in 3.4.
- `src/runner/workers/java.ts`: `serve(...)`, as `cpp.ts` does.

Change:
- `src/runner/frame.ts`: add `java: "java.worker.js"` to `WORKERS`.
- `tools/entries.mjs`: add `"java.worker": "src/runner/workers/java.ts"`.
- `tools/build-runner.mjs`: call the Java build script.
- `launcher/policy.mjs`: none expected. The Wasm GC module needs the same `wasm-unsafe-eval` the policy already has. **Unverified** until the sandbox test runs.
- `e2e/runner-isolation.spec.ts`: add the Java worker.
- `.github/workflows/ci.yml`: `actions/setup-java` with Java 21 in the `browsers` job before `npm run build`. The notices test must cover the new bundle.
- Browser floor: the CI matrix already runs Chromium, Firefox and WebKit. The Wasm GC floor is Chrome 119, Firefox 120 and Safari 18.2 (section 4, threat 9). Check the Playwright WebKit version against Safari 18.2.

### 3.7 First tests after building

1. The bundle's SHA-256 matches the pinned value.
2. Hello world compiles and prints in Chromium, Firefox and WebKit, inside the sandbox.
3. `--release 17` compile reports a line and column for a deliberate error.
4. Input spike (3.4): `System.in` gives the input the host supplies, read through `BufferedReader`.
5. Endless loop stopped; the next run works.
6. Each class in 3.3 that a lesson uses is run once. Record results.
7. Size and load time measured; the 6.7 MB figure replaced by ours.

## 4. Threats to the lesson design

1. **Java input (critical).** Every Java lesson from "read-input" on needs stdin, and the shipped TeaVM cannot supply it (3.4). The Java course cannot be moved out of drafts until a route is proved.
2. **Java licence (critical).** The bundle carries OpenJDK's compiler under GPLv2 with the Classpath Exception, and the project has no LICENSE file (3.2). Settle this before release.
3. **C# input (expected to work; must be proved).** Source suggests `SetIn` works. If M2b fails, fallbacks are: a Roslyn syntax-tree rewrite of `Console.ReadLine()` to a host method (changes what the learner's code says, needs owner approval), or a different host input route.
4. **Files (C# lesson 22, Java lesson 25).** Java reaches an in-memory virtual file system by default, so these are likely to work. .NET on Emscripten is expected to have an in-memory file system, which is **unverified**. Both need a spike.
5. **Java streams.** `Stream.filter`, `map`, `mapToInt` and `collect` are declared but their implementations are unchecked. The package is 20% fully implemented. Lesson 27 ("process-with-streams") needs a method-level spike, and may need to become loops.
6. **Java `NumberFormatException`.** `Integer.parseInt` throws TeaVM's `TNumberFormatException`. A learner's `catch (NumberFormatException e)` may not match (**unverified**). Check before lesson 4 or 6 uses it.
7. **Java records.** `ObjectMethods` (`invokedynamic`) support is unverified. Records appear in lesson 27.
8. **Java `TreeMap`.** Lessons must not use the navigable views, whose navigation methods return `null`.
9. **Java browser floor.** Wasm GC needs Chrome 119, Firefox 120 or Safari 18.2 (https://developer.chrome.com/blog/wasmgc ; caniuse via search snippet). Older browsers get a "not supported" message.
10. **C# trimming.** May remove `ReadLine` or break reflection; measure before the size is accepted.
11. **Stop and timeouts.** Both runners use the same worker terminate-and-restart pattern as C++. Neither is measured.
12. **`--release 17`.** Whether teavm-javac accepts `--release 17` in-browser is **unverified**; the course design depends on it.

## 5. Items not checked

- The .NET SDK installer size and the wasm-tools workload size.
- The exact 10.0.x patch numbers for `Microsoft.NETCore.App.Ref` and `Microsoft.NETCore.App.Runtime.Mono.browser-wasm` (NuGet shows 11.0.1 as latest).
- Hashes of the NuGet packages (not on the pages read).
- The TeaVM version used by teavm-javac.
- The TeaVM `TConsoleInputStream` and any transformer or plugin hook.
- The Java `TFileReader` and `Stream` implementation classes.
- teavm-javac's PR #30 contents.
- The .NET `features.md` on wasm-tools and heap settings (the path tried returned 404; **unverified**).
- The `tools/entries.mjs` notices test (not read).
