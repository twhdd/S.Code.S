---
slug: remove-repeats
title: Show each value once
minutes: 6
---
A table often holds the same value in many rows. `DISTINCT`, written straight after `SELECT`, keeps one copy
of each different row in the result.

```sql
SELECT DISTINCT colour
FROM cars;
```

`DISTINCT` compares whole rows of the result. With `SELECT DISTINCT colour, maker`, two cars of the same
colour from different makers both stay.

## Your task

The table `visits` records a `visitor` and the `city` they came from. Use `DISTINCT` to list every city once,
with no other column.
