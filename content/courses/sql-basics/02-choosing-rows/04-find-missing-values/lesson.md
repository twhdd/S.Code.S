---
slug: find-missing-values
title: Find missing values
minutes: 8
---
A cell with no value is `NULL`. It is not zero and it is not empty text: it means the value is unknown or not
there.

`NULL` is not equal to anything, not even to another `NULL`, so `= NULL` never matches a row. Ask with
`IS NULL` or `IS NOT NULL` instead.

```sql
SELECT name
FROM members
WHERE phone IS NULL;
```

## Your task

The table `chores` has `title`, `owner` and `done_on`. A chore that is not finished has no `done_on` date.
Use `WHERE` to show the **title** of every chore that is **not finished** and **has an owner**.
