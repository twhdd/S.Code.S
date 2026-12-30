---
slug: print-a-message
title: Make C say something
minutes: 6
---
A C program starts at `main`. The computer runs the lines between its braces from top to bottom.

`printf` shows text on the screen. Put the text between quotation marks, and end the instruction with a semicolon (`;`):

```c
#include <stdio.h>

int main(void) {
    printf("The kettle is on\n");
}
```

This prints:

```text
The kettle is on
```

`#include <stdio.h>` brings in the input and output part of the standard library, which holds `printf`. The `\n` inside the quotation marks starts a new line. It is not printed as two characters.

Text after `//` is a **comment**, and the compiler skips it. Longer comments go between `/*` and `*/`.

## Your task

Print the two lines of a bakery sign, in this order:

```text
Welcome to the bakery
Fresh bread every day
```
