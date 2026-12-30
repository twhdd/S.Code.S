---
slug: array-of-structs
title: An array of structs
minutes: 10
---
An array can hold structs as easily as numbers. `struct Plant plants[2];` makes room for two plants. Pick one with an index, then a member with a dot: `plants[1].height` is the height of the second plant. A loop can fill the places one at a time:

```c
#include <stdio.h>

struct Plant {
    int tag;
    int height;
};

int main(void) {
    struct Plant plants[2];
    for (int i = 0; i < 2; i++) {
        plants[i].tag = i + 1;
        plants[i].height = (i + 1) * 10;
    }
    printf("%d %d\n", plants[0].height, plants[1].height);
    return 0;
}
```

This prints:

```text
10 20
```

`plants[i]` is a whole struct, so `plants[i].height` reads or sets one of its members. The loop runs `i` through places 0 and 1, and stops before place 2, which does not exist.

To find the tallest plant, keep the index of the best place so far, and compare each plant with it. Start with place 0, and look at places 1 and on:

```c fragment
int best = 0;
for (int i = 1; i < 3; i++) {
    if (plants[i].height > plants[best].height) {
        best = i;
    }
}
```

Use `>`, not `>=`. When two plants are the same height, `>` keeps the one that came first, because a later plant only replaces the best one if it is taller. Afterwards, `plants[best]` is the tallest plant.

## Your task

Read three plants. Each one is a tag, then a height in centimetres, two whole numbers. Store them in an array of three `struct Plant`, then print the tag of the tallest plant. If two plants are the same height, the one read first is the tallest. Set each tag and height to 0 before you read it. If the input is `7 12 3 20 9 5`, print `3`. If the input is `7 12 3 20 9 20`, print `3`.
