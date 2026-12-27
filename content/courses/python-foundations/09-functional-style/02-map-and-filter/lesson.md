---
slug: map-and-filter
title: Change and pick without a loop
minutes: 9
---
`map(function, list)` calls the function on every item. `filter(function, list)` keeps the items for which
the function gives `True`. Both give a result you turn into a list with `list()`.

```python
words = ["oak", "maple", "fir"]
print(list(map(len, words)))
print(list(filter(lambda word: len(word) == 3, words)))
```

This prints `[3, 5, 3]` and `['oak', 'fir']`.

## Your task

Finish `even_squares`: keep the even numbers, then return the square of each. Use `filter` and `map`.
