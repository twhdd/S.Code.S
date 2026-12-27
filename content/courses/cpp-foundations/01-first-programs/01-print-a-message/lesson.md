---
slug: print-a-message
title: Make C++ say something
minutes: 6
---
A C++ program starts at `main`. The computer follows the lines between its braces from top to bottom.

`std::cout` shows text on the screen. The `<<` sends what follows to it. Put text between quotation
marks, and end each instruction with a semicolon (`;`):

```cpp
#include <iostream>

int main() {
    std::cout << "The kettle is on\n";
}
```

`#include <iostream>` brings in the part of the standard library that has `std::cout`. The `\n` inside
the quotation marks starts a new line. Neither the quotation marks nor `\n` are printed as characters.

Text after `//` is a **comment**, and the compiler skips it. Longer comments go between `/*` and `*/`.

Inside quotation marks, a backslash starts an **escape sequence**: `\n` ends the line, `\t` is a tab and
`\\` prints one backslash.

## Your task

Print these two lines, in this order:

```text
The engine is running
All systems go.
```
