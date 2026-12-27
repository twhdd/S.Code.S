---
slug: work-with-text
title: Measure, cut and change text
minutes: 9
---
A `std::string` knows its length with `size()`. `substr(start, count)` copies a piece. `std::toupper` from
`<cctype>` gives the capital form of one character.

```cpp
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string word = "maple";
    std::cout << word.size() << "\n";
    std::cout << word.substr(1, 2) << "\n";
    for (char& letter : word) {
        letter = std::toupper(letter);
    }
    std::cout << word << "\n";
}
```

This prints `5`, `ap` and `MAPLE`. The `&` lets the loop change the letters themselves.

## Your task

The input is one word of at least three letters. Print its length, its first three letters, and the whole
word in capitals, each on its own line.
