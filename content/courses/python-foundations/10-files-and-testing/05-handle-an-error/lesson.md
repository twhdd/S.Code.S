---
slug: handle-an-error
title: Handle an error with try
minutes: 9
---
Some lines can fail while the program runs. `int("seven")` stops it with a `ValueError`. Put such a line
under `try`, and say under `except` what to do if it fails:

```python
def half(text):
    try:
        return int(text) / 2
    except ValueError:
        return "not a number"

print(half("8"), half("eight"))
```

This prints `4.0 not a number`. Name the error you expect, so that other mistakes still show up.

## Your task

Finish `to_number`: return the text as a whole number, or `0` when it is not one. Use `try` and `except`.
