---
slug: decide-inside-a-function
title: Make decisions in a function
minutes: 9
---
A function can use `if`. `return` ends the function at once, so no `else` is needed here:

```python
def entry(age):
    if age < 12:
        return "free"
    return "paid"
```

`entry(8)` returns `"free"` and `entry(30)` returns `"paid"`.

## Your task

A shop charges `5` for delivery, but delivery is free for orders of `50` or more.
Write `delivery_cost(total)` so that it returns `0` or `5`.
