---
slug: read-a-number
title: Read a number
minutes: 8
---
`scanf` reads what is typed into the input box. Its first part is the format, and the rest say where to put what it reads:

```c fragment
int shelves = 0;
scanf("%d", &shelves);
```

`%d` means a whole number. The `&` before `shelves` tells `scanf` where to store the number. Give the variable a value first, such as `0`, so it is never used before it is set.

```c
#include <stdio.h>

int main(void) {
    int shelves = 0;
    scanf("%d", &shelves);
    printf("Books: %d\n", shelves * 4);
}
```

If the input is:

```text input
5
```

this prints:

```text
Books: 20
```

Print only what the task asks for. A question such as "How many shelves?" would count as output.

## Your task

A book has 300 pages. Read how many pages someone has read, and print how many are left. If the input is `120`, print:

```text
Pages left: 180
```
