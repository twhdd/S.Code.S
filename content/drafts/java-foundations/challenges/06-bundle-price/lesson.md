---
slug: bundle-price
title: Bundle price
minutes: 10
---
A shop gives every third item free. To find what to pay, count how many items are paid for: the number of items minus the
number of free ones. Integer division gives the free items, so `items / 3` is how many are free.

## Your task

Read two whole numbers on one line, separated by a space. The first is the number of items. The second is the price of one
item in pence. Every third item is free. Print `Total: N`, the price in pence of the items you pay for.

For the input `3 100`, the output is:

```text
Total: 200
```

Print nothing else.
