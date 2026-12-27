---
slug: change-text
title: Tidy up text
minutes: 9
---
Text has methods that give back a changed copy. `strip()` removes spaces at both ends, `lower()` and
`upper()` change the case, and `replace(old, new)` swaps pieces.

```python
word = "  Maple "
print(word.strip().upper())
print("a-b".replace("-", " "))
```

This prints `MAPLE` and `a b`. The original text is not changed.

## Your task

Finish `forms`: remove the spaces around `name`, then return a list with the lower-case and the upper-case
version.
