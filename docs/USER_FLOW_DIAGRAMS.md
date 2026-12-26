# User flows

These are Patchbay's flows. Observed reference behaviour is in REVERSE_ENGINEERING_REPORT.md.

## First use

```mermaid
flowchart TD
  A[Download and start, or open the website] --> B[Home]
  B --> C{Take the start quiz?}
  C -->|yes| D[Suggested path]
  C -->|no| E[Catalogue or first lesson]
  D --> F[Lesson]
  E --> F
  F --> G[Progress saved on this device]
```

## Lesson

```mermaid
stateDiagram-v2
  [*] --> Editing
  Editing --> Running: Run
  Running --> Editing: output, error, timeout or stop
  Editing --> Checking: Submit
  Checking --> Failed: a check fails
  Failed --> Editing: hint shown
  Checking --> Passed: all checks pass
  Checking --> Editing: runtime failed to load, code kept
  Passed --> Next: continue
  Editing --> Next: move on without passing
  Next --> [*]
```

## Project

```mermaid
flowchart LR
  A[Read the brief] --> B[Build and run]
  B --> C[Submit]
  C --> D{Checks pass?}
  D -->|no| B
  D -->|yes| E[Self-review checklist]
  E --> F[Compare with a sample solution]
  F --> G[Project complete]
```

## Course

```mermaid
flowchart LR
  A[Early chapters] --> B[Checkpoint project]
  B --> C[Later chapters]
  C --> D[Final project]
  D --> E[Course complete]
  A -.-> F[Challenge pack]
  C -.-> F
  A -.-> G[Cheat sheet]
```

## Moving progress to another device

```mermaid
flowchart LR
  A[Export file] --> B[Open Patchbay elsewhere]
  B --> C[Choose file]
  C --> D{Valid?}
  D -->|no| E[Explain why, change nothing]
  D -->|yes| F{Merge or replace?}
  F --> G[Import and show summary]
```
