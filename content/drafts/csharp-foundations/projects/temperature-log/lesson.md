---
slug: temperature-log
title: Temperature log
minutes: 45
kind: checkpoint
---
A weather station records one temperature for each reading. The readings arrive as a list, and you need four facts
about them: the lowest, the highest, the average, and how many readings were warm.

This project brings together input, an array, loops, decisions and integer arithmetic.

**One idea to carry in.** When you need the lowest or the highest value, start from the first reading, not from 0.
A starting value of 0 is wrong for a list where every reading is negative.

## Your task

The input has two lines. The first line is a count, `n`, of at least 1. The second line holds `n` whole numbers,
separated by single spaces. Readings can be negative.

Print four lines:

1. `Lowest: N`, the lowest reading.
2. `Highest: N`, the highest reading.
3. `Average: N`, the sum of the readings divided by `n`, with any part after the point dropped. Drop the part after
   the point the way C# integer division does, so `-16 / 3` gives `-5`.
4. `Warm days: N`, how many readings are 20 or more.

For the input `4` then `18 22 25 19`, print:

```text
Lowest: 18
Highest: 25
Average: 21
Warm days: 2
```

Print nothing else.
