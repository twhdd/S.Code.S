---
slug: use-random-numbers
title: Leave something to chance
minutes: 9
---
The `random` module picks values for you. `random.randint(a, b)` gives a whole number from `a` to `b`,
both ends included. `random.choice(list)` picks one item.

```python
import random

print(random.randint(1, 100))
print(random.choice(["red", "green"]))
```

The result changes from run to run, so a program that tests chance checks what must always be true.

## Your task

The input is a whole number. Print a random number from that number to that same number. Then roll a die 50
times with `random.randint(1, 6)` and print `True` if every roll was from 1 to 6.
