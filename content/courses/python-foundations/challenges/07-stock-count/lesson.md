---
slug: stock-count
title: Check a count before you read it
minutes: 6
---
`in` tells you whether a key is in a dictionary. Reading a key that is not there is an error, so
check first:

```python
ages = {"Ada": 36}
if "Lin" in ages:
    print(ages["Lin"])
else:
    print("No Lin")
```

## Your task

`stock` is a dictionary of item names and counts. Write `stock_count(stock, item)` so that it
returns the count for `item`, or `0` when `item` is not in `stock`.

`stock_count({"apple": 4}, "apple")` returns `4`. `stock_count({"apple": 4}, "fig")` returns `0`.
