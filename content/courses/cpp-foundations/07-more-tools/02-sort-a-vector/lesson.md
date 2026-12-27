---
slug: sort-a-vector
title: Put a vector in order
minutes: 9
---
`std::sort` from `<algorithm>` orders the items between two points. `begin()` and `end()` mark the whole
vector. With `rbegin()` and `rend()`, which run backwards, the result is largest first.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores{8, 30, 4};
    std::sort(scores.begin(), scores.end());
    std::cout << scores[0] << "\n";
}
```

This prints `4`.

## Your task

The input holds some whole numbers. Print them on one line with a space after each, smallest first. On the
next line print them largest first.
