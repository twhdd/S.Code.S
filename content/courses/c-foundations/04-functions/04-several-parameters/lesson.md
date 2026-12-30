---
slug: several-parameters
title: Several parameters
minutes: 9
---
A function can take more than one value. Separate the parameters with commas. The arguments in the call must come in the same order:

```c
#include <stdio.h>

int subtract(int first, int second) {
    return first - second;
}

int main(void) {
    printf("%d\n", subtract(10, 3));
    printf("%d\n", subtract(3, 10));
}
```

This prints:

```text
7
-7
```

The first argument goes to `first`, and the second goes to `second`. Swapping them changes the answer: `subtract(3, 10)` is `3 - 10`, which is `-7`.

To read two numbers at once, use one `scanf` with a `%d` and an `&` for each, as in the combine-conditions lesson:

```c fragment
scanf("%d %d", &length, &width);
```

## Your task

Read the length and the width of a flower bed in metres, separated by a space. Write a function `fence_length` that takes both and returns the distance around the bed. That distance is twice the length plus twice the width, so write it as `2 * (length + width)`. Print the value that `fence_length` returns. If the input is:

```text input
3 4
```

print:

```text
14
```
