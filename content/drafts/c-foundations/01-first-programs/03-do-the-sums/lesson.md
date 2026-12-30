---
slug: do-the-sums
title: Do the sums
minutes: 7
---
C uses these symbols for arithmetic: `+` adds, `-` subtracts, `*` multiplies, `/` divides and `%` gives the remainder after a division.

```c
#include <stdio.h>

int main(void) {
    printf("%d\n", 7 / 2);
    printf("%d\n", 7 % 2);
}
```

This prints:

```text
3
1
```

When both numbers are whole numbers, `/` drops the fraction: `7 / 2` is `3`, not `3.5`. The `%` sign gives what is left over: `7 % 2` is `1`.

Put a sum inside `printf` in the place of a value, and C works it out first. Brackets change the order, as in school maths: `(2 + 3) * 4` is `20`.

## Your task

A shop has 47 bottles and packs them in boxes of 6. Print how many full boxes there are, then how many bottles are left over, one per line:

```text
Full boxes: 7
Left over: 5
```
