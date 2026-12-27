---
slug: steps-to-reach
title: Count the steps to a goal
minutes: 8
---
`while` repeats its lines as long as its question is `True`. Each time round, something must change,
or the loop never ends:

```python
water = 0
while water < 3:
    water += 1
    print(f"Cup {water}")
```

## Your task

Write `steps_to_reach(goal)`. Start with `total` at `0` and `steps` at `0`. While `total` is below
`goal`, add `3` to `total` and add `1` to `steps`. Return `steps`.

`steps_to_reach(4)` returns `2`, because the total goes 3 then 6. `steps_to_reach(0)` returns `0`.
