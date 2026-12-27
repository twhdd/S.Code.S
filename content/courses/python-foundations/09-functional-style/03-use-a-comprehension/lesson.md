---
slug: use-a-comprehension
title: Build a list in one line
minutes: 9
---
A **list comprehension** makes a new list from another: `[what for item in list if condition]`. The `if`
part is optional.

```python
numbers = [1, 2, 3, 4]
print([n * 10 for n in numbers if n > 2])
```

This prints `[30, 40]`.

## Your task

Finish `long_shouts`: return, in capitals, every word that has more than three letters. Use a list
comprehension.
