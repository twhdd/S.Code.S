---
slug: stop-with-break
title: Stop early with break
minutes: 9
---
`break` leaves the loop at once. The rest of the loop body is skipped, and the code after the loop runs next:

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i == 4) {
            break;
        }
        printf("%d\n", i);
    }
    printf("Done\n");
}
```

This prints:

```text
1
2
3
Done
```

Each run of the loop, the `if` checks `i == 4`. On the fourth run the test is true, so `break` leaves the loop. The `printf` inside the loop never prints 4, and the loop does not run for 5 to 10. The `printf` after the loop then prints `Done`.

## Your task

Read a count, then read that many whole numbers. Each number is from -100 to 100. Add the numbers up, but stop at the first negative number, and print the total of the numbers before it. If the input is:

```text input
4
3 5 -1 9
```

print `8`. The `-1` stops the loop, so the `9` is never added. If no number is negative, print the total of all of them.
