# Interface specification

There is no HTTP API. These are the contracts between modules. Where this page and the code
disagree, the code is right.

## Runner

`createRunner` in `src/runner/client.ts` gives the app:

```ts
run(input: { language: Language; files: Files; stdin?: string }): Promise<RunResult>
check(input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport>
stop(): void
dispose(): void   // stops listening, for a frame that is being thrown away
```

The types are in `src/runner/protocol.ts`, and `Check` and `CheckReport` in `src/runner/checks.ts`.

A failure to load a runtime rejects with `RunnerUnavailableError`; the learner's code is kept.

### Language adapters

Each language except web implements this inside a worker:

```ts
type Adapter = {
  compiles?: boolean
  execute(job: Job, write: Write, started?: () => void): Promise<Outcome>
}
```

An adapter with `compiles` calls `started` when the program begins, so compiling and running have
separate time limits: 30 and 5 seconds. Web pages run in a preview frame instead.

## Checks

| Type | Verifies |
|---|---|
| `output` | Program output for given input; whitespace rules are explicit |
| `call` | A function's return value for given arguments |
| `query` | Rows from a query, with order considered or not |
| `dom` | Elements, attributes and computed styles |
| `source` | Use of a required construct, by parsing rather than text search |

Each language supports some of them:

| Language | Check types |
|---|---|
| Python, JavaScript | `output`, `call`, `source` |
| SQL | `query`, `source` |
| Web | `dom`, `source` |
| C, C++, C#, Java | `output` |

Java has no browser runner: its lessons run only with a JDK on the PC, through the launcher.

The content validator rejects a lesson that uses a check its language does not support.

## Storage

`createStore` in `src/storage/store.ts` returns:

```ts
getState()                                  // every store, for the progress page
getLesson(course, lesson)
saveFiles(course, lesson, files)            // refuses a file over 200,000 characters
recordAttempt(course, lesson, report, xp?)  // returns { gained, unlocked }
getSummary()                                // { xp, level, streak }
setWeeklyTarget(days)
setPath(pathSlug)
resetCourse(course)
exportAll(unsaved?)                         // a JSON Blob; unsaved: text that never reached the database
importAll(file, "merge" | "replace")        // { lessons }
```

## Lesson files

```
content/courses/<course>/
  course.json          title, language
  cheatsheet.md        optional
  <NN-chapter>/
    chapter.json       title
    <NN-lesson>/
      lesson.md        instructions; front matter has slug, title, minutes
      starter/         files the learner begins with; must not pass
      checks.json
      solution/        must pass
      wrong/<check-id>--<what-is-wrong>/   the named check must fail it
  projects/<name>/     as a lesson, plus kind (checkpoint or final) in the front matter and review.json
  challenges/<name>/   as a lesson
```

Folders are read in name order. `src/features/content/load.ts` defines the fields and rejects unknown
ones. `npm run validate:content` runs every lesson through the check engine. It can run Python,
JavaScript, SQL and C++. Web and C# courses need a browser and are checked by `e2e/web-courses.spec.ts`. C and Java have their own tests (`c-course.test.ts`, `java-course.test.ts`);
another course language has to be added to one of these.
