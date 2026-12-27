---
slug: add-a-method
title: Let an object work things out
minutes: 9
---
A method can use the object's variables and `return` a result. `const` after the brackets promises that
the method changes nothing.

```cpp
#include <iostream>

class Trip {
public:
    Trip(int km, int days) : km(km), days(days) {}

    int perDay() const {
        return km / days;
    }

private:
    int km;
    int days;
};

int main() {
    Trip walk(90, 3);
    std::cout << walk.perDay() << "\n";
}
```

## Your task

The input holds a width and a height. Make a class `Rectangle` with a method `area`, and print the area.
