---
slug: name-a-value
title: Give a value a name
minutes: 7
---
A **variable** is a name for a value. In C++ you say what type of value it holds:

| Type | Holds | Example |
|---|---|---|
| `int` | a whole number | `int cups = 3;` |
| `double` | a number with a decimal point | `double litres = 1.5;` |
| `std::string` | text | `std::string city = "Lima";` |

```cpp
int cups = 3;
std::cout << cups << "\n";
```

This prints `3`. Printing `cups` without quotation marks shows its value, not its name.
`std::string` needs `#include <string>` at the top.

## Your task

Make an `int` called `seats` with `42`, a `double` called `price` with `7.5` and a `std::string`
called `film` with `Night Train`. Print the film, the seats and the price, each on its own line.
