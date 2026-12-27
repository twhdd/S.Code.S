---
slug: take-the-top
title: Take only the first rows
minutes: 6
---
`LIMIT` comes last and cuts the result to a number of rows.

```sql
SELECT name, height
FROM hills
ORDER BY height DESC
LIMIT 2;
```

Without `ORDER BY` you cannot say which rows you will get, so the two usually go together.

## Your task

The table `songs` has `title` and `plays`. Show the **title** and **plays** of the three most played songs,
most played first. Use `ORDER BY` and `LIMIT`.
