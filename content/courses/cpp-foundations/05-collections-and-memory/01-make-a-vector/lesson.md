---
slug: make-a-vector
title: Keep many values together
minutes: 9
---
A `std::vector` holds a row of values of one type. It needs `#include <vector>`:

```cpp
std::vector<std::string> days = {"Mon", "Tue", "Wed"};
std::cout << days[0] << "\n";
std::cout << days.size() << "\n";
```

This prints `Mon` and then `3`. Positions start at `0`, so the last one is `days.size() - 1`. Asking
for a position that does not exist is a mistake that C++ does not always report.

## Your task

The prices are `4`, `9`, `2` and `7`. Read a position counted from 1, from 1 to 4. Print the price at
that position, then how many prices there are. For the input `2`, print:

```text
9
4
```
