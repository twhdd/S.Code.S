# Interface specification

There is no HTTP API. These are the contracts between modules.

## Runner

```ts
type Language = "python" | "javascript" | "sql" | "web" | "java" | "cpp" | "csharp"
type Files = Record<string, string>

interface CodeRunner {
  run(input: { language: Language; files: Files; stdin?: string }): Promise<RunResult>
  check(input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport>
  stop(): void
}

type RunResult = {
  status: "ok" | "compile-error" | "error" | "timeout" | "stopped"
  stdout: string
  stderr: string
  diagnostics: Diagnostic[]
  tables?: { columns: string[]; rows: unknown[][] }[]
  truncated: boolean
  durationMs: number
}

type Diagnostic = {
  file: string
  line: number
  column?: number
  severity: "error" | "warning"
  message: string
}

type CheckReport = {
  passed: boolean
  results: { id: string; passed: boolean; message: string; hint?: string }[]
  diagnostics: Diagnostic[]
  stopped?: boolean // the learner pressed Stop; results are empty and it is not an attempt
}
```

The shape of each check is the `Check` type in `src/runner/checks.ts`.

A failure to load a runtime rejects with `RunnerUnavailableError`; the learner's code is kept.

### Language adapters

Each language implements this inside the sandbox. `prepare` compiles; a language with no compile step only bundles its files. A set of checks compiles once per program and executes as often as needed.

```ts
interface LanguageAdapter<Program> {
  capabilities: { stdin: boolean; checks: CheckType[] }
  prepare(files: Files): Promise<{ program: Program | null; diagnostics: Diagnostic[] }>
  execute(program: Program, stdin: string): Promise<Omit<RunResult, "diagnostics">>
}
```

The 5-second limit covers `execute` only.

## Checks

| Type | Verifies |
|---|---|
| `output` | Program output for given input; whitespace rules are explicit |
| `call` | A function's return value for given arguments |
| `query` | Rows from a query, with order considered or not |
| `dom` | Elements, attributes and computed styles |
| `source` | Use of a required construct, by parsing rather than text search |

`CheckType` is one of these names. Each language supports some of them:

| Language | Check types |
|---|---|
| Python, JavaScript | `output`, `call`, `source` |
| SQL | `query`, `source` |
| Web | `dom`, `source` |
| Java, C++, C# | `output`, `call` |

For Java, C++ and C#, `call` compiles a small test program together with the learner's files. The content validator rejects a lesson that uses a check its language does not support.

## Storage

```ts
interface ProgressStore {
  getState(): Promise<ProgressState>   // every store, for the progress page
  getLesson(course: string, lesson: string): Promise<LessonProgress | null>
  saveFiles(course: string, lesson: string, files: Files): Promise<void>
  recordAttempt(course: string, lesson: string, report: CheckReport): Promise<RewardSummary>
  getSummary(): Promise<{ xp: number; level: number; streak: number }>
  setWeeklyTarget(days: number): Promise<void>
  setPath(pathSlug: string): Promise<void>
  resetCourse(courseSlug: string): Promise<void>
  exportAll(): Promise<Blob>
  importAll(file: Blob, mode: "merge" | "replace"): Promise<ImportSummary>
}
```

## Lesson files

```
content/courses/<course>/
  course.json          title, language
  <NN-chapter>/
    chapter.json       title
    <NN-lesson>/
      lesson.md        instructions; front matter has slug, title, minutes
      starter/         files the learner begins with; must not pass
      checks.json
      solution/        must pass
      wrong/<check-id>--<what-is-wrong>/   the named check must fail it
```

Folders are read in name order. `src/features/content/load.ts` defines the fields and rejects unknown ones. `npm run validate:content` runs every lesson through the check engine; it can run Python only so far, and each new course language has to be added to `courses.test.ts`.
