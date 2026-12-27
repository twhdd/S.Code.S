---
slug: inventory-tool
title: Inventory tool
minutes: 75
kind: final
---
A shop keeps its stock in one dictionary: each item name is a key, and its count is the value.
Every function in this project works on that dictionary.

Your task is to write four functions:

- `add_stock(stock, item, amount)` adds `amount` to the count for `item`. An item that is not yet
  in `stock` starts at `amount`. Return the dictionary.
- `remove_stock(stock, item, amount)` takes `amount` away from the count for `item`. The count never
  goes below `0`: if there is less than `amount`, it becomes `0`. The item stays in the dictionary
  with `0`. If `item` is not in `stock`, nothing changes and no new item is added. Return the
  dictionary.
- `low_items(stock, limit)` returns a list of the names whose count is **below** `limit`, in the
  order they were added to the dictionary. A count equal to `limit` is not low.
- `total_count(stock)` returns the sum of all the counts. An empty dictionary has a total of `0`.

For example, with `stock = {"tea": 4, "milk": 5, "fig": 0}`:

- `low_items(stock, 5)` returns `["tea", "fig"]`
- `total_count(stock)` returns `9`

Keep each function short, and build `low_items` and `total_count` from the loops you already know.
