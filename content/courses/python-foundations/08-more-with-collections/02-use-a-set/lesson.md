---
slug: use-a-set
title: Keep each value once
minutes: 9
---
A **set** holds values with no repeats. `set(list)` makes one from a list.

```python
colours = ["red", "blue", "red"]
unique = set(colours)
print(len(unique))
print("blue" in unique)
```

This prints `2` and `True`. A set has no order, so sort it with `sorted(unique)` before showing it.
`text.split()` cuts a line into a list of words.

## Your task

The input is one line of words. Use `set()` to print how many **different** words it holds.
