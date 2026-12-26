---
slug: look-up-by-name
title: Look things up by name
minutes: 10
---
A dictionary pairs keys with values, inside curly brackets. Use a key to read or change its value.
`in` tells you whether a key is there:

```python
ages = {"Ada": 36}
ages["Lin"] = 29
ages["Ada"] += 1
print(ages["Ada"])
print("Sam" in ages)
```

This prints `37` and then `False`. Reading a key that is not there is an error.

## Your task

`stock` is a dictionary of item names and counts. Write `restock(stock, item, amount)` so that it
adds `amount` to that item's count and returns the dictionary. A new item starts at `amount`.
