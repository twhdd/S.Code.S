---
slug: sort-a-list
title: Put a list in order
minutes: 9
---
`list.sort()` puts a list in order, smallest first, and changes the list itself. `sorted(list)` leaves it
alone and gives you a new one.

```python
scores = [8, 3, 5]
scores.sort()
print(scores)
print(sorted(scores, reverse=True))
```

`scores[-1]` is the last item.

## Your task

The input is one line of whole numbers. Print them one per line, smallest first. Then print the largest one
again on a last line.
