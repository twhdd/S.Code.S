---
slug: filter-rows
title: Keep only some rows
minutes: 8
---
`WHERE` comes after `FROM` and keeps only the rows for which its condition is true.

```sql
SELECT name
FROM parcels
WHERE weight_kg > 5;
```

| Sign | Keeps rows where the value is |
|---|---|
| `=` | equal |
| `<>` | not equal |
| `>` and `<` | more than, less than |
| `>=` and `<=` | at least, at most |

Text goes in single quotes, such as `WHERE city = 'York'`. Comparing text with `=` minds capital letters.

## Your task

The table `films` has `title`, `year` and `minutes`. Use `WHERE` to show the **title** and **minutes** of the
films that are longer than 100 minutes. A film of exactly 100 minutes is not longer than 100.
