---
slug: add-a-method
title: Let an object work things out
minutes: 9
---
A method can read the object's attributes through `self` and give back a result with `return`.

```python
class Trip:
    def __init__(self, km, days):
        self.km = km
        self.days = days

    def per_day(self):
        return self.km / self.days

print(Trip(90, 3).per_day())
```

This prints `30.0`.

## Your task

Give `Rectangle` a method `area` that returns width times height. Then finish the function `area_of` so it
makes a rectangle and returns its area.
