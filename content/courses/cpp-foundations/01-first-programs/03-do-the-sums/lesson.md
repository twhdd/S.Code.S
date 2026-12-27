---
slug: do-the-sums
title: Do the sums
minutes: 8
---
C++ works out sums with `+`, `-`, `*` (times) and `/` (divide). Brackets go first, then `*` and `/`.

Between two `int` values, `/` keeps only the whole part, and `%` gives what is left over:

```cpp
std::cout << 17 / 5 << "\n";
std::cout << 17 % 5 << "\n";
```

This prints `3` and then `2`, because 5 fits into 17 three times with 2 left.

C++ has no sign for powers. `std::pow(2, 3)` from `#include <cmath>` gives `8`.

## Your task

There are `31` eggs, packed `6` to a box. Keep the two numbers in variables `eggs` and `box`, and
print three lines:

1. how many boxes are full
2. how many eggs are left over
3. twice the number of eggs, minus one box of eggs
