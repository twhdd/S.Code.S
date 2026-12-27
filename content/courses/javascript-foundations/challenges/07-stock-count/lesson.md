---
slug: stock-count
title: Check a count before you read it
minutes: 6
---
`in` tells you whether an object has a name. Reading a name that is not there gives `undefined`, so
check first.

## Your task

`stock` is an object of item names and counts. Complete `stockCount` so that it returns the count
for `item`, or `0` when `item` is not in `stock`.

`stockCount({ apple: 4 }, "apple")` returns `4`. `stockCount({ apple: 4 }, "fig")` returns `0`.
