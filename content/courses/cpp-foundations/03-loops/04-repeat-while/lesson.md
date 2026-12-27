---
slug: repeat-while
title: Repeat while something is true
minutes: 9
---
A `while` loop keeps going as long as its comparison is true. Use it when you do not know how many
turns you will need:

```cpp
int money = 1;
while (money < 10) {
    money = money * 2;
}
std::cout << money << "\n";
```

This prints `16`. Something inside the loop must change the comparison, or the loop never ends.

## Your task

Read a whole number. Halve it, dropping any remainder, again and again until it is `1` or less. Print
how many times you halved it. For `20` the values are 10, 5, 2, 1, so print `4`.
