---
slug: several-parameters
title: More than one value
minutes: 9
---
A function can have several parameters, separated by commas. A parameter with `=` has a default,
used when the call leaves it out:

```python
def label(item, count=1):
    return f"{count} x {item}"

print(label("pear", 3))
print(label("fig"))
```

This prints `3 x pear` and then `1 x fig`.

## Your task

Write `total_price(price, quantity)` so that it returns the price times the quantity. Give
`quantity` a default of `1`.
`total_price(4, 3)` returns `12`, and `total_price(7)` returns `7`.
