---
slug: temperature-label
title: Name the temperature
minutes: 8
---
`elif` asks the next question only when the ones above were `False`, and the first `True` one wins:

```python
def speed_word(speed):
    if speed > 100:
        return "Fast"
    elif speed > 40:
        return "Steady"
    else:
        return "Slow"
```

## Your task

Write `temperature_label(degrees)` so that it returns:

- `"cold"` for a value below 10
- `"mild"` for 10 up to 24
- `"hot"` for 25 and above

`temperature_label(12)` returns `"mild"`.
