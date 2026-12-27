---
slug: follow-a-pointer
title: Follow a pointer
minutes: 12
---
Every variable lives somewhere in memory. `&name` gives its **address**, and a **pointer** is a
variable that holds an address:

```cpp
int apples = 4;
int* chosen = &apples;
*chosen = 9;
std::cout << apples << "\n";
```

This prints `9`. `int*` means "a pointer to an int", and `*chosen` is the variable it points to. You
can point the same pointer at a different variable later. Only follow a pointer that points at
something.

A pointer that points at nothing should be set to `nullptr`. Check for it before following the pointer:

```cpp
int* target = nullptr;
if (target != nullptr) {
    std::cout << *target << "\n";
}
```

## Your task

Read two different whole numbers. Point a pointer at the **smaller** one and add `10` through the
pointer. Then print both variables on one line. For the input `3 8`, print `13 8`.
