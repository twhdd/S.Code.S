---
slug: count-and-add
title: Count, add and average
minutes: 10
---
An **aggregate function** reads many rows and gives back one value.

| Function | Gives |
|---|---|
| `COUNT(*)` | the number of rows |
| `COUNT(column)` | the number of rows where that column is not `NULL` |
| `SUM(column)` | the total |
| `AVG(column)` | the average |
| `MIN(column)`, `MAX(column)` | the smallest, the largest |

```sql
SELECT COUNT(*), MAX(height), ROUND(AVG(height), 1)
FROM hills;
```

`ROUND(value, 1)` keeps one digit after the point.

## Your task

The table `orders` has `customer`, `amount` and `coupon`. Some orders used no coupon. Show **one row** with
four values worked out with aggregate functions, in this order:

1. how many orders there are,
2. how many of them used a coupon,
3. the total of all amounts,
4. the average amount, rounded to one digit after the point.
