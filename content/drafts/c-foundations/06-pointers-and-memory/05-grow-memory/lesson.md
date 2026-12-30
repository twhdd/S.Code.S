---
slug: grow-memory
title: Grow memory with realloc
minutes: 10
---
`malloc` gives you a block of a fixed size. When you need more room later, `realloc` changes the size of a block you already have. It takes the old pointer and the new size in bytes. It returns a pointer to the block at its new size, and the values in the old block are kept:

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *values = NULL;
    for (int i = 1; i <= 3; i++) {
        int *bigger = realloc(values, i * sizeof(int));
        if (bigger == NULL) {
            free(values);
            printf("out of memory\n");
            return 1;
        }
        values = bigger;
        values[i - 1] = i * 10;
    }
    printf("%d\n", values[0] + values[1] + values[2]);
    free(values);
    return 0;
}
```

This prints:

```text
60
```

`realloc` may move the block to a new address, so always use the pointer it returns. The program puts that result in `bigger` first. If `realloc` fails, it returns `NULL`, but the old block is still there. `values` must still hold its address so that the program can free it. Writing a `NULL` result straight into `values` would lose that address and leave the memory in use.

`realloc(NULL, size)` does the same job as `malloc(size)`, so a pointer that starts as `NULL` can grow from nothing.

`scanf` also gives back a value: how many numbers it read. `scanf("%d", &number) == 1` is true only when a number was read, so a loop that uses it stops at the end of the input as well.

## Your task

Read whole numbers until you read a `0`. The `0` is not part of the list. Keep the numbers in `int *values`, which starts as `NULL`. Before you store each number, make the block one place bigger with `realloc`, into a temporary pointer as in the example. Print the sum of the numbers. Write the loop as `while (scanf("%d", &number) == 1 && number != 0)`. If the input is `4 5 6 0`, print `15`. If the input is `0`, print `0`.

```text input
4 5 6 0
```
