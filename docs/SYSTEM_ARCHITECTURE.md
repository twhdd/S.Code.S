# System architecture

## Overview

```mermaid
flowchart LR
  B[Browser] --> W[Web app<br/>Next.js]
  W --> D[(PostgreSQL)]
  W -->|private network| R[Runner service]
  R -->|one per execution| S[Sandbox container<br/>no network]
  W -.optional.-> O[Ollama]
  W -.optional.-> M[SMTP]
```

Four required parts: browser, web app, database, runner. Ollama and SMTP are optional.

## Decisions

| # | Decision | Reason |
|---|---|---|
| A1 | Next.js App Router, TypeScript, Tailwind, shadcn/ui, Monaco | The brief's preferred stack |
| A2 | Plain PostgreSQL in Docker rather than Supabase | Only a database is needed. Supabase's self-hosted stack adds many services. Any PostgreSQL, including Supabase's, works through `DATABASE_URL`. |
| A3 | Drizzle ORM with SQL migrations | Typed queries and reviewable SQL |
| A4 | Database-backed sessions, Argon2id password hashes | Sessions can be revoked; no external identity service |
| A5 | Separate runner service using Docker | Learner code must be isolated from the web process. Docker is available here (E32). |
| A6 | Course content in repository files | See DATABASE_SCHEMA.md |
| A7 | All grading on the server | A client-reported pass can be forged |

## Modules

```
apps/web/src/
  app/            routes and API handlers only
  features/       auth, onboarding, catalog, lesson, progress, rewards,
                  paths, projects, profile, certificates, tutor
  components/ui/  shared primitives
  lib/            db, env, http, rate-limit
apps/runner/      execution service
packages/content/ courses, checks, paths, briefs, achievements, validators
packages/shared/  Zod schemas and types used by web and runner
```

A feature exposes its public functions from one index file. Features do not import each other's internals.

## Code execution

The web app depends on an interface, so the sandbox can be replaced:

```ts
interface CodeRunner {
  execute(request: RunRequest): Promise<RunResult>
}
```

| Lesson type | Run | Submit |
|---|---|---|
| Python, JavaScript | Runner | Runner, with the exercise's checks |
| SQL | Runner, using SQLite and a seeded file | Runner compares result sets |
| HTML/CSS | Sandboxed iframe in the browser | Runner parses the page with a DOM library and evaluates checks |

### Sandbox limits

Each execution uses a new container that is then removed: no network, read-only root, small temporary filesystem, non-root user, all capabilities dropped, `no-new-privileges`, default seccomp profile, 0.5 CPU, 128 MB memory, 64 processes, 5 s wall time, 64 KB output. The runner queues work beyond a fixed concurrency.

### Threats

| Threat | Response |
|---|---|
| Escape from the sandbox | Limits above; no host mounts or secrets. For a public deployment, use gVisor or a separate host. |
| Runner has Docker access, equivalent to host root | Private network only, shared secret, fixed images and arguments, no learner input in the command line |
| Learner code forges a pass | Checks run outside the learner's process and results are tagged with a per-run nonce |
| Preview script reaches the app | `sandbox="allow-scripts"` without `allow-same-origin`, plus a strict CSP |
| XP farming by concurrent requests | Unique key on `xp_events` |
| Host exhaustion | Rate limits, queue bound, size limits |

Containers share the host kernel, so this is reasonable isolation for a personal or classroom server, not proof against a determined attacker.

## Submission sequence

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Web app
  participant R as Runner
  participant D as PostgreSQL
  B->>W: POST /api/lessons/:slug/submissions
  W->>W: validate, rate limit, load checks
  W->>R: execute files with check inputs
  R-->>W: outputs
  W->>W: evaluate checks
  opt signed in
    W->>D: transaction: submission, progress, XP, achievements
  end
  W-->>B: result and rewards
```

## AI tutor

Off unless `OLLAMA_URL` is set. The prompt contains the lesson, the learner's code and the last result, and asks for one hint at a time. It never includes the reference solution. The learner's code is treated as data. Output is rendered as sanitised Markdown. The tutor cannot affect grading. An Ollama Docker image is present on this machine, but no model has been confirmed (E32). Automated tests use a stub server, which proves integration, not answer quality; quality needs a real model.

## Service limits and self-hosted alternatives

| Service | Required | Note |
|---|---|---|
| PostgreSQL, runner | yes | Both self-hosted by default |
| GitHub or Google sign-in | no | Free, but needs an app registration by the host |
| SMTP | no | Without it, reset links are written to the server log for the host to pass on |
| Ollama | no | Local; needs several GB of disk and memory |

The runner needs a machine with Docker, so the full system cannot run on serverless hosting alone.
