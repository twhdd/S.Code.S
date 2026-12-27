---
slug: remove-from-a-list
title: Take items out
minutes: 9
---
`list.remove(value)` takes out the first item equal to `value`. `list.pop()` takes out the last item and
gives it back.

```python
queue = ["ana", "bo", "cy", "di"]
queue.remove("bo")
last = queue.pop()
print(queue)
print(last)
```

This leaves `['ana', 'cy']`, and `last` is `di`.

## Your task

Finish `tidy`: remove the item `unwanted` from `items`, then remove the last item, and return the list.
