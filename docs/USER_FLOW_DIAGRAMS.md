# User flows

These are Patchbay's flows. Observed reference behaviour is in REVERSE_ENGINEERING_REPORT.md.

## Guest to member

```mermaid
flowchart TD
  A[Landing page] --> B[Open any lesson]
  B --> C[Run and submit as guest]
  C --> D[Progress kept on this device]
  D --> E{Create account?}
  E -->|not now| B
  E -->|yes| F[Register]
  F --> G[Onboarding, skippable]
  G --> H{Guest work found?}
  H -->|no| K[Dashboard]
  H -->|yes| I[Offer import]
  I -->|accept| J[Server re-grades each lesson]
  J --> K
  I -->|decline| K
```

## Lesson

```mermaid
stateDiagram-v2
  [*] --> Editing
  Editing --> Running: Run
  Running --> Editing: output or error
  Editing --> Grading: Submit
  Grading --> Failed: a check fails
  Failed --> Editing: hint shown
  Grading --> Passed: all checks pass
  Grading --> Editing: runner unavailable, code kept
  Passed --> Next: continue
  Editing --> Next: move on without passing
  Next --> [*]
```

## Course to certificate

```mermaid
flowchart TD
  A[Complete required lessons] --> B[Open final project]
  B --> C[Build in project editor]
  C --> D[Self-review checklist]
  D --> E[Submit]
  E --> F{Checks pass?}
  F -->|no| C
  F -->|yes| G[Confirm name on certificate]
  G --> H[Certificate issued]
  H --> I[PDF and public verification page]
```

## Project

```mermaid
flowchart LR
  A[Brief or blank project] --> B[Edit files]
  B --> C[Run or preview]
  C --> B
  C --> D{Publish?}
  D -->|yes| E[Public page and profile]
  D -->|no| F[Stays private]
  E --> G[Others can copy]
```

## Password reset

```mermaid
flowchart LR
  A[Request reset] --> B[Same reply for any email]
  B --> C{SMTP configured?}
  C -->|yes| D[Email link]
  C -->|no| E[Link in server log for the host]
  D --> F[Set new password]
  E --> F
  F --> G[Other sessions ended]
```

## Tutor

```mermaid
flowchart LR
  A{Tutor enabled?} -->|no| B[Control not shown]
  A -->|yes| C[Ask about this lesson]
  C --> D[One hint, streamed]
  D --> C
```
