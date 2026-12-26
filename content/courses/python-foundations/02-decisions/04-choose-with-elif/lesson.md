---
slug: choose-with-elif
title: Choose between several
minutes: 8
---
`elif` (short for "else if") asks another question when the ones above were `False`. Python takes
the **first** that is `True` and skips the rest:

```python
speed = int(input())
if speed > 100:
    print("Fast")
elif speed > 40:
    print("Steady")
else:
    print("Slow")
```

## Your task

Read a score. Print `Gold` for 90 or more, `Silver` for 60 or more, and `Bronze` otherwise.
If the input is `75`:

```text
Silver
```
