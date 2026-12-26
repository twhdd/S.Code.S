# API specification

JSON over HTTPS, under `/api`. Request bodies are validated with Zod. Course content is rendered by server components and needs no public API.

## Conventions

- Success: `{ "data": ... }`. Failure: `{ "error": { "code", "message", "fields"? } }`.
- Session: `HttpOnly`, `Secure`, `SameSite=Lax` cookie. Mutations also require a matching `Origin` header.
- Codes: 400 `invalid_input`, 401 `unauthenticated`, 403 `forbidden`, 404 `not_found`, 409 `conflict`, 413 `too_large`, 429 `rate_limited`, 503 `runner_unavailable` or `tutor_unavailable`.
- Limits protect the host and apply equally to everyone. Self-hosters can change them.

## Accounts

| Method and path | Access | Purpose |
|---|---|---|
| POST `/api/auth/register` | guest | `{email, password}`; creates a session |
| POST `/api/auth/login` | guest | `{email, password}`; one generic failure message |
| POST `/api/auth/logout` | user | Ends the session |
| POST `/api/auth/password-reset` | guest | `{email}`; same response whether or not the account exists |
| POST `/api/auth/password-reset/confirm` | guest | `{token, password}`; ends other sessions |
| GET `/api/auth/oauth/:provider` and `/callback` | guest | Enabled only when configured |
| GET, PATCH, DELETE `/api/me` | user | Profile, onboarding answers, account deletion |
| GET `/api/me/export` | user | All stored data as JSON |

## Learning

| Method and path | Access | Purpose |
|---|---|---|
| POST `/api/run` | anyone | `{language, files, stdin?}` → `{stdout, stderr, exitCode, timedOut, truncated, durationMs}` |
| POST `/api/lessons/:slug/submissions` | anyone | `{files}` → grading result; stored and rewarded only for users |
| PUT `/api/lessons/:slug/draft` | user | `{files}`; autosave |
| DELETE `/api/lessons/:slug/draft` | user | Reset exercise |
| POST `/api/me/import` | user | `{lessons: [{slug, files}]}`; each is re-graded before it counts |
| GET `/api/me/progress` | user | Lessons, XP, level, streak, achievements |
| PUT, DELETE `/api/paths/:slug/enrollment` | user | Join or leave a path |

Grading result:

```json
{
  "passed": false,
  "checks": [
    { "id": "greets-by-name", "passed": false, "message": "The greeting is missing the name.", "hint": "Join the two strings with +." }
  ],
  "rewards": { "xp": 0, "levelUp": null, "achievements": [] }
}
```

Hidden check inputs and reference solutions are never sent to the browser.

## Projects and certificates

| Method and path | Access | Purpose |
|---|---|---|
| GET, POST `/api/projects` | user | List or create |
| GET `/api/projects/:id` | owner, or anyone if published | Read |
| PATCH, DELETE `/api/projects/:id` | owner | Rename, publish, delete |
| PUT, DELETE `/api/projects/:id/files/*path` | owner | Save or remove a file |
| POST `/api/projects/:id/submissions` | owner | `{selfReview}` → checks |
| POST `/api/projects/:id/copy` | user | Copy a published project |
| POST `/api/courses/:slug/certificate` | user | Issue if eligible; repeat calls return the same certificate |
| GET `/api/certificates/:code/pdf` | anyone with the code | PDF with QR code |

Verification page: `/verify/:code`, showing name, course and date only.

## Tutor

| Method and path | Access | Purpose |
|---|---|---|
| GET `/api/tutor/status` | anyone | `{enabled}` |
| POST `/api/lessons/:slug/tutor` | user | `{message, files}` → streamed text |
| DELETE `/api/lessons/:slug/tutor` | user | Clear the conversation |

## Internal runner

`POST /execute` on a private network, authenticated with a shared secret and never exposed publicly: `{language, files, stdin, limits}` → the same shape as `/api/run`.
