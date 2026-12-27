---
slug: check-with-assert
title: State what must be true
minutes: 9
---
`assert condition, message` does nothing when the condition is true, and stops the program with the message
when it is not. It records what a piece of code expects.

```python
def share(cost, people):
    assert people > 0, "nobody to share with"
    return cost / people

print(share(12, 4))
```

`sum(list)` adds up a list.

## Your task

Finish `average`: assert that the list is not empty, then return the sum divided by the length.
