---
slug: repeat-with-for
title: Say it again without typing it again
minutes: 6
---
A **loop** runs the same lines several times. `range(4)` makes the loop go round four times. As
with `if`, indent the lines that belong to it:

```python
for turn in range(4):
    print("Tick")
print("Tock")
```

This prints `Tick` four times, then `Tock` once.

## Your task

Use a loop to print `Knock` three times, then print `Who is there?` once:

```text
Knock
Knock
Knock
Who is there?
```
