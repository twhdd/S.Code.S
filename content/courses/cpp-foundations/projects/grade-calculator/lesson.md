---
slug: grade-calculator
title: Grade calculator
minutes: 45
kind: checkpoint
---
A teacher wants three facts about a set of scores. This program brings together input, a vector, a
loop, decisions and a function.

**One idea to carry in.** A `char` holds a single character, in single quotation marks, and a function
can return one:

```cpp
char sizeFor(int width) {
    if (width > 10) {
        return 'L';
    }
    return 'S';
}
```

## Your task

The input starts with how many scores follow (at least 1), then that many whole scores from `0` to
`100`. Print three lines:

1. `Average: N`, the average rounded down
2. `Highest: N`, the highest score
3. `Grade: X`, judged on that rounded average

| Average | Grade |
|---|---|
| 90 or more | `A` |
| 80 to 89 | `B` |
| 70 to 79 | `C` |
| 60 to 69 | `D` |
| under 60 | `F` |

For the input `3 72 88 95`, print:

```text
Average: 85
Highest: 95
Grade: B
```
