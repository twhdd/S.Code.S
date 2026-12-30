---
slug: find-an-address
title: Find an address
minutes: 9
---
Every variable is stored somewhere in memory, at an address. `&` gives you that address. A pointer is a variable that holds an address. You declare one with `*` after the type:

```c
#include <stdio.h>

int main(void) {
    int number = 7;
    int *where = &number;
    printf("%d\n", *where);
}
```

This prints:

```text
7
```

`&number` is the address of `number`. `int *where` declares `where` as a pointer to an `int`, and `where = &number` stores that address in it. `*where` goes to the address and reads the value there, so it gives `7`.

You have used `&` before, in `scanf("%d", &shelves)` from the read-a-number lesson. `scanf` needs the address so that it can store what it reads there.

A pointer can point somewhere else later. `where = &other;` makes it hold the address of `other` instead. There is no `*` there, because the pointer itself changes, not the value it points at.

An address can be different on each run, so a program that prints an address may give different output each time. The examples in this chapter print values, never addresses.

## Your task

Read two whole numbers, `first` and `second`, with one `scanf("%d %d", ...)`, which has a `%d` and an `&` for each number, as in the combine-conditions lesson. Declare a pointer named `largest` that points at the bigger of the two. If they are equal, point at `first`. Print the value that `largest` points at. Bigger means greater, so -5 is bigger than -9. If the input is `3 9`, print `9`. If the input is `8 2`, print `8`.