---
slug: change-through-a-pointer
title: Change a value through a pointer
minutes: 10
---
A function gets a copy of each plain value it is given. Changing the copy leaves the caller's variable alone:

```c
#include <stdio.h>

void add_bonus(int score, int bonus) {
    score = score + bonus;
}

int main(void) {
    int score = 70;
    add_bonus(score, 15);
    printf("%d\n", score);
}
```

This prints:

```text
70
```

To change the caller's variable, the function needs its address. `int *score` is a pointer parameter. It holds the address of an `int`, and `*score` means the value at that address. So `*score = *score + bonus;` changes the variable that was passed in:

```c fragment
void add_bonus(int *score, int bonus) {
    *score = *score + bonus;
}
```

Call it with `&`: `add_bonus(&score, 15);`. After that call, `score` in `main` is 85.

## Your task

Read a score and a bonus with `scanf("%d %d", ...)`. Write `add_bonus`, which takes `int *score` and `int bonus` and adds the bonus to the value that `score` points at. In `main`, call it with `&score`, then print `score`. If the input is `70 15`, print `85`. If the input is `40 0`, print `40`.

```text input
70 15
```
