---
slug: change-an-object
title: Change what an object holds
minutes: 9
---
Attributes can change after the object is made. A method that updates `self` changes that one object and
no other.

```python
class Counter:
    def __init__(self):
        self.count = 0

    def tick(self):
        self.count += 1

door = Counter()
door.tick()
door.tick()
print(door.count)
```

This prints `2`.

## Your task

Give `Account` a method `deposit` that adds an amount to `balance`. Finish `balance_after` so it makes one
account, deposits every amount in the list and returns the balance.
