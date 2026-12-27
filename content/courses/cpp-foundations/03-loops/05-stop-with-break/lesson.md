---
slug: stop-with-break
title: Stop with break
minutes: 9
---
`break` leaves a loop at once. `std::cin >> word` can be the comparison of a `while` loop: it is true
for as long as there is another word to read.

```cpp
int number = 0;
while (std::cin >> number) {
    if (number < 0) {
        break;
    }
    std::cout << number << "\n";
}
```

This prints each number until it meets a negative one.

## Your task

Read words until you meet the word `stop`. Print how many words came before it. For the input
`red green stop blue`, print:

```text
Words: 2
```
