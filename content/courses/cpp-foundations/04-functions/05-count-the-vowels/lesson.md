---
slug: count-the-vowels
title: Count the vowels
minutes: 10
---
A function can hold a loop and a decision, and return what it found. A single character goes between
**single** quotation marks:

```cpp
int countSpaces(std::string text) {
    int count = 0;
    for (char letter : text) {
        if (letter == ' ') {
            ++count;
        }
    }
    return count;
}
```

`countSpaces("a b c")` is `2`.

## Your task

Write a function `countVowels` that returns how many of `a`, `e`, `i`, `o` and `u` a text holds. Read
one line, all in small letters, and print the number. For `open the gate`, print `5`.
