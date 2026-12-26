---
slug: if-else
title: Choose between two
minutes: 7
---
`else` gives the lines to run when the question is `False`:

```python
coins = int(input())
if coins >= 10:
    print("You can buy it")
else:
    print("Keep saving")
```

`%` gives what is left over after dividing: `7 % 3` is `1`, and `6 % 3` is `0`.

## Your task

Read a whole number. Print `Even` if it divides by 2 with nothing left over, and `Odd` if not.
If the input is `8`:

```text
Even
```
