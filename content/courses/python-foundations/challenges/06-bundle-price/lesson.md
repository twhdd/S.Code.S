---
slug: bundle-price
title: Price a bundle
minutes: 5
---
A parameter with `=` has a default. The default is used when the call leaves that value out:

```python
def label(item, count=1):
    return f"{count} x {item}"

print(label("fig"))
```

This prints `1 x fig`.

## Your task

Write `bundle_price(count, each=3)` so that it returns `count` times `each`. When `each` is left
out it is `3`.

`bundle_price(2)` returns `6`, and `bundle_price(2, 5)` returns `10`.
