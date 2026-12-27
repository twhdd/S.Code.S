---
slug: group-rows
title: One summary for each group
minutes: 9
---
`GROUP BY` splits the rows into groups that share a value. Each aggregate then works on one group at a time,
and the result has one row for each group.

```sql
SELECT colour, COUNT(*)
FROM cars
GROUP BY colour;
```

In a grouped query, select the column you group by and aggregates of the others. Any other plain column would
show a value from just one row of the group.

You can sort the groups by a total: name it with `AS`, then use that name after `ORDER BY`.

```sql
SELECT colour, COUNT(*) AS cars_of_colour
FROM cars
GROUP BY colour
ORDER BY cars_of_colour DESC;
```

## Your task

The table `sales` has `shop`, `item` and `units`. Use `GROUP BY` to show each **shop** and the **total units** it sold.
