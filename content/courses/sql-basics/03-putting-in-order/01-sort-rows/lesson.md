---
slug: sort-rows
title: Sort the rows
minutes: 8
---
A table has no promised order. When order matters, ask for it with `ORDER BY`, at the end of the query.

```sql
SELECT name, height
FROM hills
ORDER BY height DESC;
```

`ASC` puts the smallest first, or A before Z, and is what you get if you write nothing. `DESC` puts the
largest first.

A second column after a comma settles ties in the first. Each column has its own direction:

```sql
ORDER BY region, height DESC
```

## Your task

The table `players` has `name`, `team` and `score`. Show **name, team and score** for every player, sorted by
team from A to Z. Within a team, put the highest score first. Use `ORDER BY`.
