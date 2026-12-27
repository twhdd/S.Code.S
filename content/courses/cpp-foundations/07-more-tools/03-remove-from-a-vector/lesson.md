---
slug: remove-from-a-vector
title: Take items out of a vector
minutes: 9
---
`pop_back()` removes the last item. `erase(items.begin() + n)` removes the item at position `n`, counting
from `0`.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers{10, 20, 30, 40};
    numbers.pop_back();
    numbers.erase(numbers.begin());
    for (int number : numbers) {
        std::cout << number << "\n";
    }
}
```

This prints `20` and `30`.

## Your task

The input holds at least three words. Remove the last one, then the one at position `1`, and print what is
left, one per line.
