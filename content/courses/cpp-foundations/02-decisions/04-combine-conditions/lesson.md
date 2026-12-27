---
slug: combine-conditions
title: Ask two questions at once
minutes: 8
---
You can join comparisons:

- `a && b` is true when **both** are true.
- `a || b` is true when **at least one** is true.
- `!a` is true when `a` is false.

```cpp
int hour = 8;
if (hour < 9 || hour >= 17) {
    std::cout << "Closed\n";
}
```

This prints `Closed`. One `std::cin` can read two numbers: `std::cin >> width >> height;`.

## Your task

Read an age, then `1` if the person is invited or `0` if not. Print `Come in` when they are at least
18 **and** invited. Otherwise print `Sorry`. For the input `25 1`, print `Come in`.
