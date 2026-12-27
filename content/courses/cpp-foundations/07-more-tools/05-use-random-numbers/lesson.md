---
slug: use-random-numbers
title: Roll from a seed
minutes: 9
---
`std::mt19937` from `<random>` produces a long run of numbers that look random. You start it with a
**seed**. The same seed always gives the same run, which makes a program with chance in it testable.

```cpp
#include <iostream>
#include <random>

int main() {
    std::mt19937 generator(7);
    std::cout << generator() % 100 << "\n";
}
```

Each call `generator()` gives the next number. `% 100` keeps it from `0` to `99`.

## Your task

The input is a seed. Start a generator with it, then print three die rolls from `1` to `6`, one per line.
Make each roll with `generator() % 6 + 1`.
