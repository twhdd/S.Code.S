---
slug: make-a-list
title: Many values, one name
minutes: 8
---
A list holds several values in order, inside square brackets. Positions start at `0`, and `-1`
means the last one:

```python
colours = ["red", "green", "blue"]
print(colours[0])
print(colours[-1])
```

This prints `red` and then `blue`.

## Your task

Write `ends(items)` so that it returns a new list holding the first and last value of `items`.
`ends(["a", "b", "c"])` returns `["a", "c"]`. The list always has at least one value.
