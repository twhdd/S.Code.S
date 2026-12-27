---
slug: return-a-value
title: Give an answer back
minutes: 9
---
A function can hand a result back with `return`. Write the type of the result before the name,
instead of `void`:

```cpp
int doubled(int number) {
    return number * 2;
}
```

`int total = doubled(4) + 1;` gives `total` the value `9`. A returned value is not printed unless you
print it.

## Your task

Write a function `toSeconds` that takes minutes and returns the number of seconds. Read two lengths in
minutes, and print their total in seconds. For the input `2 3`, print `300`.
