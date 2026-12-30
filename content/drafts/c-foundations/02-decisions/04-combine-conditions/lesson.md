---
slug: combine-conditions
title: Combine conditions
minutes: 9
---
Two tests can be joined into one condition:

- `&&` means **and**: both sides must be true.
- `||` means **or**: at least one side must be true.
- `!` means **not**: it turns true into false, and false into true.

```c
#include <stdio.h>

int main(void) {
    int age = 70;
    int hasPass = 0;
    if (age >= 65 || hasPass == 1) {
        printf("Discount\n");
    }
    if (age >= 65 && hasPass == 1) {
        printf("Free ride\n");
    }
    if (!(age < 18)) {
        printf("Adult\n");
    }
}
```

This prints:

```text
Discount
Adult
```

The first `if` is true, because `age >= 65` is true and `||` needs only one true side. The second is false, because `hasPass` is not `1`, and `&&` needs both sides true. The third is true, because `age < 18` is false and `!` turns that into true.

`&&` is worked out before `||`. Brackets make the order clear, so write `a || (b && c)` rather than relying on the rule.

## Your task

Read two whole numbers, a visitor's age and whether they hold a pass, separated by a space. Use `1` for a pass and `0` for no pass. Print `Free entry` if the visitor is under 5, or is over 65 and holds a pass. Otherwise print `Pay entry`.

One `scanf` can read both numbers, with a `%d` and an `&` for each:

```c fragment
scanf("%d %d", &age, &pass);
```
