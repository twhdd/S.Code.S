---
slug: swap-two-values
title: Swap two values
minutes: 10
---
Swapping two values needs a third place. Try it with plain variables first. If `first` takes the value of `second` straight away, the first value is lost, so save it in `temp` before you overwrite it:

```c
#include <stdio.h>

int main(void) {
    int first = 4;
    int second = 7;
    int temp = first;
    first = second;
    second = temp;
    printf("%d %d\n", first, second);
}
```

This prints:

```text
7 4
```

`temp` keeps the first value safe while `first` takes the second value. Without `temp`, `first = second;` would overwrite the 4, and both variables would end up holding 7.

A function cannot do this to the caller's variables on its own. Given plain copies of the numbers, it swaps only its own copies, and the numbers in `main` stay as they were:

```c fragment
void swap_copies(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}
```

To reach the caller's variables, pass their addresses with `&`. Inside the function, `*a` is the value at the address `a`, as `*level` was in the last lesson, so writing to `*a` changes the variable in `main`.

## Your task

Write `swap`, which takes two pointers to `int`, `int *a` and `int *b`, and exchanges the values they point at. In `main`, read two whole numbers, call `swap` with their addresses, and print the two numbers on one line, separated by a space. If the input is `3 9`, print `9 3`. If the input is `-2 -7`, print `-7 -2`. If the input is `0 5`, print `5 0`.
