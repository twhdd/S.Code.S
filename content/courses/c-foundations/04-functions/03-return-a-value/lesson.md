---
slug: return-a-value
title: Return a value
minutes: 9
---
A function can give a value back. Put the type before its name, such as `int`, and use `return` to send the value out:

```c
#include <stdio.h>

int double_it(int value) {
    return value * 2;
}

int main(void) {
    int result = double_it(21);
    printf("%d\n", result);
    printf("%d\n", double_it(5));
}
```

This prints:

```text
42
10
```

`return value * 2;` works out the answer and ends the function at that point. The call `double_it(21)` becomes `42`, so `int result = double_it(21);` stores `42` in `result`. A call that gives a value can also be used straight away, as the second `printf` does.

A function with `void` before its name gives nothing back. A function with `int` must `return` a number.

## Your task

Read a whole number `n` from 0 to 100. Write a function `sum_up_to` that adds 1, 2, 3 and so on up to `n`, and returns the total. Use a loop, as in the loops chapter. Print the value that `sum_up_to` returns. If the input is `4`, print `10`, because 1 + 2 + 3 + 4 is 10. If the input is `0`, print `0`.
