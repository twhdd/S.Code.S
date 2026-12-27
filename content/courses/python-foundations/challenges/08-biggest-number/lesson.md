---
slug: biggest-number
title: Find the biggest number
minutes: 8
---
A loop can keep the best value seen so far. Start with the first value, then compare each value with
it:

```python
prices = [3, 5, 4]
best = prices[0]
for price in prices:
    if price > best:
        best = price
print(best)
```

This prints `5`.

## Your task

Write `biggest(numbers)` so that it returns the largest value in the list. The list always has at
least one value, and the values can be negative.

`biggest([3, 9, 4])` returns `9`.
