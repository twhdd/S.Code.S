---
slug: read-a-file
title: Read a file line by line
minutes: 9
---
A `for` loop over an open file gives one line at a time, each still ending in `\n`. `int()` ignores that
ending.

```python
with open("temps.txt", "w") as file:
    file.write("18\n21\n")

with open("temps.txt") as file:
    for line in file:
        print(int(line) + 1)
```

This prints `19` and `22`.

## Your task

The starter code writes three scores to `scores.txt`. Read the file with a `for` loop, then print the total of the scores and
how many there are.
