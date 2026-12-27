---
slug: calculate-and-name
title: Calculate and name a column
minutes: 7
---
A query can work something out for each row. The signs are `+`, `-`, `*` for multiply and `/` for divide.

```sql
SELECT name, weight_kg * 1000 AS grams
FROM parcels;
```

`AS` gives the new column a name of your choosing. The table itself does not change.

Dividing two whole numbers drops the part after the point: `7 / 2` is `3`. Write `7 / 2.0` to get `3.5`.

## Your task

The table `orders` has `item`, `price` and `quantity`. For every order, show the **item** and then what that
order costs: the price times the quantity. Use `AS` to call the second column `total`. Column names are not
checked, only the values.
