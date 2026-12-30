---
slug: stock-count
title: Stock count
minutes: 12
---
Read lines until the input ends, using the same loop as the earlier lessons on reading input. Each line has an item name, a
space, and a quantity. Keep one running total and one count of the items that are low on stock.

## Your task

Read lines until the input ends. Each line holds an item name and a quantity, separated by a space. An item is low on stock
when its quantity is less than 5. Print two lines:

- `Low stock: N`, the number of items with a quantity less than 5
- `Total: N`, the sum of all the quantities

For the input:

```text input
apples 3
pears 10
```

the output is:

```text
Low stock: 1
Total: 13
```

Print nothing else.
