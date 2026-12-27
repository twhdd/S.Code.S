---
slug: work-with-decimals
title: Work with decimals
minutes: 8
---
A number with a decimal point, such as `2.5`, is called a **float**. `float()` turns typed text into one,
as `int()` does for whole numbers:

```python
length = float(input())
print(length * 3)
```

Floats are stored very closely, not always exactly: `0.1 + 0.2` prints `0.30000000000000004`. To show a
fixed number of places, add `:.2f` inside an f-string:

```python
print(f"{0.1 + 0.2:.2f}")
```

This prints `0.30`.

## Your task

Read a bill, then the number of people. Print what each person pays, with two decimal places. If the
input is `30` and then `4`, print:

```text
7.50
```
