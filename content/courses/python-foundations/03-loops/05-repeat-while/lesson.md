---
slug: repeat-while
title: Repeat until something changes
minutes: 9
---
`while` keeps going **as long as** its question is `True`. Something inside the loop must change the
answer, or it never ends:

```python
water = 0
while water < 3:
    water += 1
    print(f"Cup {water}")
```

To count down instead, `n -= 1` is short for `n = n - 1`. If a program does run for ever, press
**Stop**.

## Your task

Read a number. Count down from it to 1 with a `while` loop, then print `Lift off`. If the input
is `3`:

```text
3
2
1
Lift off
```
