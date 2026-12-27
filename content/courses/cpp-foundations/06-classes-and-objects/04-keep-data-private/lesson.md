---
slug: keep-data-private
title: Guard what an object holds
minutes: 9
---
Parts under `private:` can only be touched by the class's own methods. That lets the class refuse changes
that make no sense.

```cpp
#include <iostream>

class Tank {
public:
    void fill(int litres) {
        if (litres > 0) {
            stored += litres;
        }
    }

    int level() const {
        return stored;
    }

private:
    int stored = 0;
};

int main() {
    Tank tank;
    tank.fill(40);
    tank.fill(-10);
    std::cout << tank.level() << "\n";
}
```

This prints `40`. Writing `tank.stored = -10;` in `main` would not compile.

## Your task

The input holds some whole numbers. Make a class `Account` with a private balance, a method `deposit` that
ignores amounts below zero, and a method `total`. Deposit every number and print the total.
