---
slug: count-with-range
title: Count as you go
minutes: 7
---
The name after `for` holds a different number on each turn. `range(3, 6)` gives `3`, `4` and `5`:
it starts at the first number and stops **before** the second.

```python
for floor in range(3, 6):
    print(f"Floor {floor}")
```

## Your task

Read a number, and print every whole number from 1 up to and including it. If the input is `4`:

```text
1
2
3
4
```
