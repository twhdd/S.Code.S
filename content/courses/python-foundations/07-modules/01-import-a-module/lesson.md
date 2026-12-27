---
slug: import-a-module
title: Borrow ready-made tools
minutes: 9
---
A **module** is a file of ready-made code. `import` brings it in, and you reach what it holds with a dot.

```python
import math

print(math.ceil(2.1))
print(math.pi)
```

`math.sqrt(x)` gives the square root of `x`, and `math.floor(x)` rounds down to a whole number.

## Your task

The input is a whole number. Print its square root, then the square root rounded down. For `10`:

```text
3.1622776601683795
3
```
