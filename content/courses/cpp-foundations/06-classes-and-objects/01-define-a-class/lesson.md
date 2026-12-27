---
slug: define-a-class
title: Make your own type
minutes: 9
---
A **class** is a type you design. An **object** is one value of that type. A function inside a class is a
**member function**, often called a method.

```cpp
#include <iostream>

class Lamp {
public:
    void switchOn() {
        std::cout << "light\n";
    }
};

int main() {
    Lamp desk;
    desk.switchOn();
}
```

Parts under `public:` can be used from outside the class. The class ends with `};`, semicolon included.

## Your task

Make a class `Robot` with a method `status` that prints `ready`. Create a robot in `main` and call it.
