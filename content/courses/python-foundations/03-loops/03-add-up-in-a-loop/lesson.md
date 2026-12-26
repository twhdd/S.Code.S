---
slug: add-up-in-a-loop
title: Keep a running total
minutes: 8
---
Start a variable **before** the loop, and add to it on each turn. `total += n` is short for
`total = total + n`:

```python
points = 0
for level in range(1, 4):
    points += 10
print(points)
```

This prints `30`. The last line is not indented, so it runs once, after the loop.

## Your task

Read a number, and print the total of all the whole numbers from 1 up to it. If the input is `4`,
the total is 1 + 2 + 3 + 4:

```text
10
```
