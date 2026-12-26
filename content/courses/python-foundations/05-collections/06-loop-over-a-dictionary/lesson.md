---
slug: loop-over-a-dictionary
title: Go through a dictionary
minutes: 11
---
`items()` gives you each key with its value, in the order they were added:

```python
points = {"Ada": 12, "Lin": 7}
for name, score in points.items():
    print(f"{name}: {score}")
```

This prints `Ada: 12` and then `Lin: 7`.

## Your task

A shop reorders an item when fewer than `5` are left. Write `running_low(stock)` so that it returns
a list of the names of those items. For `{"apple": 2, "pear": 9, "fig": 0}` it returns
`["apple", "fig"]`.
