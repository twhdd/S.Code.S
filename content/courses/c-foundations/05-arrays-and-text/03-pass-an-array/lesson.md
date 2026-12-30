---
slug: pass-an-array
title: Pass an array to a function
minutes: 9
---
A function can take an array. Write the parameter as `int values[]`, as `char text[]` was. The function does not know how many places the array has, so pass the count as a second parameter:

```c
#include <stdio.h>

int total(int values[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) {
        sum = sum + values[i];
    }
    return sum;
}

int main(void) {
    int scores[3] = {70, 85, 92};
    printf("%d\n", total(scores, 3));
}
```

This prints:

```text
247
```

`total(scores, 3)` hands over the array and the count. Inside the function, `values[i]` reads the places of `scores`, because the function works on the same array and gets no copy. The loop stops at `count`, so it never reads a place that does not exist.

To count the places that pass a test, start a counter at 0 and add 1 each time the test is true, as the vowels lesson did.

## Your task

Read a count from 1 to 5, then read that many whole numbers of rain, in millimetres, into `int rain[5] = {0};`. Write a function `dry_days` that takes the array and the count, and returns how many of those days had 0 rain. Print what `dry_days` returns. If the input is:

```text input
5
0 3 0 0 5
```

print `3`.
