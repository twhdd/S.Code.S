---
slug: use-a-tuple
title: Keep values that belong together
minutes: 9
---
A **tuple** is like a list that cannot change. Write it with round brackets. You can **unpack** it into
separate names in one line.

```python
point = (3, 8)
x, y = point
print(x)
print(y)
```

Unpacking works on a list of the same length too.

## Your task

`swap` receives two values, such as `["left", "right"]`. Unpack them and return a list with the two in
reverse order.
