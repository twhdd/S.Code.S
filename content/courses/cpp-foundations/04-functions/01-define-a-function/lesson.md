---
slug: define-a-function
title: Name a piece of work
minutes: 9
---
A **function** is a named piece of code that you can run whenever you like. Define it before `main`,
then **call** it by writing its name with brackets:

```cpp
#include <iostream>

void drawLine() {
    std::cout << "-----\n";
}

int main() {
    drawLine();
    drawLine();
}
```

This prints two lines of dashes. `void` means the function gives nothing back.

## Your task

Write a function `cheer` that prints `Go team!`. Read a number, and call `cheer` that many times.
