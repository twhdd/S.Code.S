---
slug: loop-over-a-list
title: Work through a list
minutes: 10
---
`for` visits each value in a list, and `len` tells you how many there are:

```python
prices = [3, 5, 4]
total = 0
for price in prices:
    total += price
print(total)
print(len(prices))
```

This prints `12` and then `3`.

## Your task

Write `average(scores)` so that it returns the total of the scores divided by how many there are.
An empty list has no average, so return `0` for it.
`average([2, 4, 6])` returns `4.0`.
