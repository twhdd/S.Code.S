# S.Code.S

A free app for learning to program by writing and running real code. It works offline, needs no account, and keeps your work on your device.

Python, JavaScript, C, C#, C++, Java, SQL, and HTML and CSS courses are written, each with lessons, projects, challenges and a cheat sheet. Java programs need a JDK on your PC, because the app ships none.

## Run it

You need [Node.js](https://nodejs.org) 22 or later, and the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) with its WebAssembly tools (`dotnet workload install wasm-tools`) to build the C# runner.

```
npm ci
npm run build
npm start
```

Then open http://127.0.0.1:4173/. Your progress belongs to that exact address. If another program uses the port, close it, or set `SCODES_PORT` and keep using the same number.

## Compilers

On Windows, S.Code.S can run C, C++, C# and Java programs with the compilers already on your PC. Programs run in a sandbox, and only after you click Allow for that compiler's folder. The app asks before it reads that folder, and "Remove permission" takes the access back. Without an allowed compiler, C, C++ and C# run in the browser. Java has no browser runner, so it needs a JDK. Native compilers work on Windows only.

| Language | Native compiler needed | Official download |
|---|---|---|
| C and C++ | GCC 12 or later, on `PATH` or in MSYS2's `ucrt64` or `mingw64` folder | [MSYS2](https://www.msys2.org) |
| C# | .NET 10 | [Microsoft .NET](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) |
| Java | JDK 17 or later, in its default install folder (the course was checked with Temurin 25) | [Eclipse Temurin](https://adoptium.net/temurin/releases/?version=25) |

## Work on it

| Command | Does |
|---|---|
| `npm run dev` | Starts a development server that reloads as you edit |
| `npm test` | Runs unit tests; some skip unless a compiler is named in an `SCS_*` environment variable |
| `npm run validate:content` | Proves each lesson's checks: solutions pass, starters and wrong answers fail. Web and C# courses need a browser: `npm run build`, then `npx playwright test web-courses`. C is proved by `npx vitest run src/features/content/c-course.test.ts` |
| `npm run test:e2e` | Tests the built app in three browsers; build first, and run `npx playwright install` once |
| `npm run package` | Puts the built app and its launcher in a zip in `dist/`; build first. On Windows, run `npm start` once before it, so the native helpers exist |
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |

Plans and decisions are in [doc](doc). Start with the [roadmap](doc/IMPLEMENTATION_ROADMAP.md).
