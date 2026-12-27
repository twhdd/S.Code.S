---
slug: import-one-name
title: Import just what you need
minutes: 9
---
`from module import name` brings in one thing, which you then use without the module's name in front.

```python
from datetime import date

birthday = date(2030, 5, 17)
print(birthday.month)
print(birthday.strftime("%A"))
```

`strftime("%A")` gives the name of the weekday.

## Your task

The input holds a year, a month and a day on three lines. Make a `date` from them, then print its year and
its weekday name.
