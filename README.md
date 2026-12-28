# S.Code.S

A free app for learning to program by writing and running real code. It works offline, needs no account, and keeps your work on your device.

Python, JavaScript, C#, C++, SQL, and HTML and CSS courses are written, each with lessons, projects, challenges and a cheat sheet. Java is planned.

## Run it

You need [Node.js](https://nodejs.org) 22 or later, and the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) with its WebAssembly tools (`dotnet workload install wasm-tools`) to build the C# runner.

```
npm ci
npm run build
npm start
```

Then open http://127.0.0.1:4173/. Your progress belongs to that exact address. If another program uses the port, close it, or set `SCODES_PORT` and keep using the same number.

## Work on it

| Command | Does |
|---|---|
| `npm run dev` | Starts a development server that reloads as you edit |
| `npm test` | Runs unit tests |
| `npm run validate:content` | Proves each lesson's checks: solutions pass, starters and wrong answers fail. Web and C# courses need a browser: `npm run build`, then `npx playwright test web-courses` |
| `npm run test:e2e` | Tests the built app in three browsers; build first, and run `npx playwright install` once |
| `npm run package` | Puts the built app and its launcher in a zip in `dist/`; build first |
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |

Plans and decisions are in [doc](doc). Start with the [roadmap](doc/IMPLEMENTATION_ROADMAP.md).
