---
slug: repeat-with-for
title: Repeat with for
minutes: 9
---
A `for` loop runs the same lines again and again while it counts:

```cpp
for (int step = 1; step <= 3; ++step) {
    std::cout << "Step " << step << "\n";
}
```

This prints `Step 1`, `Step 2` and `Step 3`. The brackets hold three parts: where to start
(`int step = 1`), when to keep going (`step <= 3`) and what to do after each turn (`++step` adds one).

## Your task

Read a number of laps, then print one line for each lap. If the input is `3`, print:

```text
Lap 1
Lap 2
Lap 3
```
