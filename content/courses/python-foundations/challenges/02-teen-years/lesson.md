---
slug: teen-years
title: Is it a teen age
minutes: 6
---
`and` is `True` only when both questions are. Two comparisons can share one `and`:

```python
def is_small(number):
    return number > 0 and number < 10
```

## Your task

Write `is_teen(age)` so that it returns `True` when `age` is from 13 up to and including 19, and
`False` otherwise.

`is_teen(13)` returns `True`, and `is_teen(20)` returns `False`.
