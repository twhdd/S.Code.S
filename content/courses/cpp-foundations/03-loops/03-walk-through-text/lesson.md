---
slug: walk-through-text
title: Walk through text
minutes: 8
---
A `std::string` is a row of characters. A `for` loop can take them one at a time:

```cpp
std::string word = "sun";
for (char letter : word) {
    std::cout << letter << "\n";
}
```

This prints `s`, `u` and `n` on separate lines. A `char` holds a single character.

## Your task

Read one word and print it with a full stop after every letter, all on one line. If the input is
`cat`, print:

```text
c.a.t.
```
