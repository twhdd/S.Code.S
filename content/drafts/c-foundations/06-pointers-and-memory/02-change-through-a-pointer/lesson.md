---
slug: change-through-a-pointer
title: Change a value through a pointer
minutes: 10
---
A function gets a copy of each plain value it is given. Changing the copy leaves the caller's variable alone:

```c
#include <stdio.h>

void level_up(int level) {
    level = level + 1;
}

int main(void) {
    int level = 3;
    level_up(level);
    printf("%d\n", level);
}
```

This prints:

```text
3
```

To change the caller's variable, the function needs its address. `int *level` is a pointer parameter. It holds the address of an `int`, and `*level` means the value at that address. So `*level = *level + 1;` changes the variable that was passed in:

```c fragment
void level_up(int *level) {
    *level = *level + 1;
}
```

Call it with `&`: `level_up(&level);`. After that call, `level` in `main` is 4.

## Your task

Read a score and a bonus with `scanf("%d %d", ...)`. Write `add_bonus`, which takes `int *score` and `int bonus` and adds the bonus to the value that `score` points at. In `main`, call it with `&score`, then print `score`. If the input is `70 15`, print `85`. If the input is `40 0`, print `40`.
