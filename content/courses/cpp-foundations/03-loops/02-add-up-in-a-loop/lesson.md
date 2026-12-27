---
slug: add-up-in-a-loop
title: Keep a running total
minutes: 9
---
To add up many numbers, start a total at `0` before the loop and add to it inside. `total += amount`
means the same as `total = total + amount`.

```cpp
int total = 0;
for (int number = 1; number <= 4; ++number) {
    total += number;
}
std::cout << total << "\n";
```

This prints `10`. You can also read a new value on each turn, with `std::cin` inside the loop.

## Your task

The input starts with how many amounts follow, then the amounts themselves. Print their total. For the
input `3 5 10 2`, print:

```text
Total: 17
```
