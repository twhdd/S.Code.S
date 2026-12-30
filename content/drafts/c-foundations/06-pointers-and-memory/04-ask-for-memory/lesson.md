---
slug: ask-for-memory
title: Ask for memory
minutes: 10
---
The size of a variable is fixed when the program is written. Sometimes the program only learns how much room it needs when it runs, such as the number of values the user will type. For that, ask for memory with `malloc`, which is in `<stdlib.h>`:

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int count = 3;
    int *values = malloc(count * sizeof(int));
    if (values == NULL) {
        printf("out of memory\n");
        return 1;
    }
    for (int i = 0; i < count; i++) {
        values[i] = (i + 1) * 10;
    }
    printf("%d\n", values[2]);
    free(values);
    return 0;
}
```

This prints:

```text
30
```

`malloc` takes a number of bytes and returns the address of that memory. `sizeof(int)` is the number of bytes in one `int`, so `count * sizeof(int)` is room for `count` whole numbers. Once you have that address in `values`, you can use `values[i]` just as you used an array before.

`malloc` returns `NULL` when it has no memory to give. `NULL` means "no address", so check for it before you use the memory, as the program above does. `return 1;` ends `main` early and tells the system that the program failed. `return 0;` means success.

When you have finished with the memory, give it back with `free`. Memory you never free stays in use until the program ends.

A count of 0 needs no memory at all, so a program can skip `malloc` in that case.

## Your task

Read a count `n` from 0 to 10. If `n` is 0, print `0` and do not call `malloc`. Otherwise, ask `malloc` for room for `n` whole numbers, read the numbers into that room, and print their sum. Check the pointer for `NULL`, and free the memory before the program ends. If the input is `3` then `10 20 30`, print `60`. If the input is `1` then `7`, print `7`.

```text input
3
10 20 30
```
