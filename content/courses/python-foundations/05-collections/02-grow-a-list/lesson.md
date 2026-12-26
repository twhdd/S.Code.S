---
slug: grow-a-list
title: Add to a list
minutes: 8
---
`append` adds a value to the end of a list. It changes the list you already have and returns
nothing:

```python
queue = ["Ada"]
queue.append("Lin")
print(queue)
```

This prints `['Ada', 'Lin']`.

## Your task

Write `add_item(basket, item)` so that it adds the item to the end of the basket and then returns
the basket. `add_item(["milk"], "bread")` returns `["milk", "bread"]`.
