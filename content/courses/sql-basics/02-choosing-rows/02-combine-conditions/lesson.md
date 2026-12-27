---
slug: combine-conditions
title: Combine conditions
minutes: 9
---
`AND` keeps a row only when both conditions are true. `OR` keeps it when at least one is. `NOT` turns a
condition round.

```sql
SELECT name
FROM flats
WHERE rooms >= 2 AND NOT floor = 0;
```

SQL reads `AND` before `OR`. When you mix them, use brackets to say what belongs together:

```sql
WHERE (town = 'Hull' OR town = 'York') AND rent < 900
```

## Your task

The table `bikes` has `name`, `kind`, `price` and `in_stock` (`1` for yes, `0` for no). Show the **name** of
every bike that is in stock **and** whose kind is `'road'` or `'gravel'`. Use `WHERE`.
