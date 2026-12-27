# Data schema

Data lives in the browser's IndexedDB. Content is read from files by stable **slug**.

```mermaid
erDiagram
  lessonProgress ||--o{ attempts : has
  lessonProgress ||--o| rewards : earns
  settings ||--|| settings : single
```

## Stores

| Store | Key | Fields |
|---|---|---|
| `lessonProgress` | `lessonSlug` | `courseSlug`, `status` (`started`, `completed`), `files`, `completedAt`, `updatedAt` |
| `attempts` | auto | `lessonSlug`, `passed`, `checkIds` failed, `createdAt`; newest 20 kept per lesson |
| `rewards` | `kind:slug` | `amount`, `createdAt`, `localDate` |
| `achievements` | `achievementSlug` | `unlockedAt` |
| `activityDays` | `localDate` | `passes` |
| `settings` | `"settings"` | `weeklyTargetDays`, `lastExportAt`, `pathSlug` (`editorFontSize` comes with the feature that uses it) |

`lessonSlug` is `<course>/<lesson>`, so two courses can use the same lesson name. The database is called `scodes`.

The theme is kept in `localStorage` instead, because it must be read before the first paint to avoid a flash of the wrong colours.

Projects and challenges use `lessonProgress` too. Their names are `<course>/projects/<name>` and `<course>/challenges/<name>`, which is how lesson counts leave them out. Its review list is not stored: finishing needs every line ticked, so `completed` says it.

`schemaVersion` of an export is 2. Version 1 files still import.

## Rules

- **XP**: lesson 10, challenge 15, checkpoint project 40, final project 80. The `rewards` key makes each payable once.
- **Level**: level *n* begins at `25 * n * (n - 1)` XP, so levels 1 to 4 begin at 0, 50, 150 and 300.
- **Streak**: consecutive `activityDays`. Today being empty does not break it.
- **Course reset**: clears progress, attempts and code for that course after confirmation. Rewards already earned stay and are not paid again.
- **Atomicity**: progress, reward, activity and achievements are written in one transaction.

## Export file

JSON with `app`, `schemaVersion`, `exportedAt` and every store. Import validates the whole file with Zod before writing, then either merges (completed wins, newer code wins) or replaces. A lesson added by either way has a date in the future brought back to the time of the import. An export also holds text that could not be saved. A failed import changes nothing.
