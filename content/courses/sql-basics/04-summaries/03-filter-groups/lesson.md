---
slug: filter-groups
title: Keep only some groups
minutes: 9
---
`WHERE` chooses rows **before** they are grouped. `HAVING` chooses groups **after**, so it can test an
aggregate.

```sql
SELECT colour, COUNT(*)
FROM cars
WHERE year >= 2020
GROUP BY colour
HAVING COUNT(*) >= 2;
```

The parts always come in this order: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`.

## Your task

The table `runs` has `runner` and `km`. Only runs of **at least 2 km** count. Show each runner who has **at
least 3** runs that count, with two values after the name: how many runs count, and their total distance. Use `WHERE` for the runs
and `HAVING` for the runners.
