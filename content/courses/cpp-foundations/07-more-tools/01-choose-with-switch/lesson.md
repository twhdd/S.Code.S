---
slug: choose-with-switch
title: Choose among many values
minutes: 9
---
`switch` compares one whole number or character with several `case` values. `break` leaves the switch;
without it, the code carries on into the next case. `default` runs when nothing matched.

```cpp
#include <iostream>

int main() {
    char light = 'a';
    switch (light) {
        case 'r':
            std::cout << "stop\n";
            break;
        case 'a':
            std::cout << "wait\n";
            break;
        default:
            std::cout << "go\n";
    }
}
```

## Your task

The input is a day number. Print `Monday` for `1`, `Tuesday` for `2`, `Wednesday` for `3` and
`another day` for anything else. Use `switch`.
