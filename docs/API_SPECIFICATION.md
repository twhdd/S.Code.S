# Interface specification

There is no HTTP API. These are the contracts between modules.

## Runner

```ts
type Language = "python" | "javascript" | "sql" | "web"
type Files = Record<string, string>

interface CodeRunner {
  run(input: { language: Language; files: Files; stdin?: string }): Promise<RunResult>
  check(input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport>
  stop(): void
}

type RunResult = {
  status: "ok" | "error" | "timeout" | "stopped"
  stdout: string
  stderr: string
  tables?: { columns: string[]; rows: unknown[][] }[]
  truncated: boolean
  durationMs: number
}

type CheckReport = {
  passed: boolean
  results: { id: string; passed: boolean; message: string; hint?: string }[]
}
```

A failure to load a runtime rejects with `RunnerUnavailableError`; the learner's code is kept.

## Checks

| Type | Verifies |
|---|---|
| `output` | Program output for given input; whitespace rules are explicit |
| `call` | A function's return value for given arguments |
| `query` | Rows from a query, with order considered or not |
| `dom` | Elements, attributes and computed styles |
| `source` | Use of a required construct, by parsing rather than text search |

## Storage

```ts
interface ProgressStore {
  getLesson(slug: string): Promise<LessonProgress | null>
  saveFiles(slug: string, files: Files): Promise<void>
  recordAttempt(slug: string, report: CheckReport): Promise<RewardSummary>
  getSummary(): Promise<{ xp: number; level: number; streak: number }>
  resetCourse(courseSlug: string): Promise<void>
  exportAll(): Promise<Blob>
  importAll(file: Blob, mode: "merge" | "replace"): Promise<ImportSummary>
}
```

## Lesson files

```
content/courses/<course>/<chapter>/<lesson>/
  lesson.md      instructions; front matter has slug, title, minutes
  starter/       files the learner begins with
  checks.json
  solution/      must pass
  wrong/<case>/  each must fail, naming the check expected to catch it
```
