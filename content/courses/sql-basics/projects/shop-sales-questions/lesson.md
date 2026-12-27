---
slug: shop-sales-questions
title: Shop sales questions
minutes: 45
kind: checkpoint
---
A small shop keeps one table, `sales`, with `id`, `day`, `item`, `category`, `quantity` and `price` (the price
of one, in whole coins). The same item can appear on more than one day.

One idea is new. An aggregate can total a calculation as well as a column:

```sql
SELECT SUM(width * height)
FROM tiles;
```

## Your task

Answer four questions with **four `SELECT` queries, in this order**, each ending with a semicolon. Write no
other `SELECT`, because the results are checked one by one. Column names are up to you.

1. **Drinks.** The `item` and `quantity` of each sale in the category `'drink'`, largest quantity first.
2. **Takings.** One value: the money from all sales, that is quantity times price, added up.
3. **Categories.** For each category: the `category`, the number of things sold, and the money taken. Put the
   category that took the most money first.
4. **Good sellers.** Each `item` that sold at least 5 in total, with that total. Put the largest total first.
   Items with equal totals go in A to Z order.
