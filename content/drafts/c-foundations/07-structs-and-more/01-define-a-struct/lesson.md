---
slug: define-a-struct
title: Define a struct
minutes: 10
---
Some values belong together. The width and height of one rectangle, for example, are two numbers that only make sense as a pair. A `struct` groups them under one name. Define the shape once, outside `main`, and then make variables of that type:

```c
#include <stdio.h>

struct Rectangle {
    int width;
    int height;
};

int main(void) {
    struct Rectangle box;
    box.width = 4;
    box.height = 3;
    printf("%d\n", box.width * box.height);
    return 0;
}
```

This prints:

```text
12
```

`struct Rectangle { ... };` creates a new type called `struct Rectangle`, with two members, `width` and `height`. The `;` after the closing brace is required. `struct Rectangle box;` makes one variable of that type. `box.width` picks the member `width` of `box`. A member works like any other `int`: you can set it, read it and use it in a sum.

Each variable has its own members. A second `struct Rectangle` would have its own `width` and `height`, and changing one would not change the other.

Members start with no useful value, as a plain `int` does, so set each one before you read it. `scanf` can store into a member too: `scanf("%d", &box.width);` gives the address of that member, just as `&shelves` did in the lesson on reading a number.

## Your task

Read two whole numbers: the width, then the height. Store them in the members of one `struct Rectangle` variable, then print its area, which is the width times the height. Set both members to 0 before you read them. If the input is `5 2`, print `10`. If the input is `2 6`, print `12`.
