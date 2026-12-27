---
slug: use-a-constructor
title: Set an object up as it is made
minutes: 9
---
A **constructor** has the same name as its class and runs when an object is made. The part after `:`
puts the values into the object's own variables.

```cpp
#include <iostream>
#include <string>

class Cup {
public:
    Cup(std::string drink, int size) : drink(drink), size(size) {}

    void label() {
        std::cout << drink << " " << size << "\n";
    }

private:
    std::string drink;
    int size;
};

int main() {
    Cup mine("tea", 250);
    mine.label();
}
```

## Your task

The input holds a one-word title and a number of pages. Make a class `Book` with a constructor, and a
method `describe` that prints them like `Emma: 300 pages`.
