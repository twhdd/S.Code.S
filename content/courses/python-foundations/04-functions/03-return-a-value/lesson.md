---
slug: return-a-value
title: Hand a result back
minutes: 9
---
`return` sends a value back to the line that called the function:

```python
def double(number):
    return number * 2

answer = double(4)
print(answer + 1)
```

This prints `9`. Returning is not printing: `print` shows text on the screen, while `return` gives
your program a value it can keep using.

## Your task

Write `square(number)` so that it returns the number multiplied by itself. `square(4)` returns `16`.
