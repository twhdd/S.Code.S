---
slug: run-code-if
title: Do one thing or the other
minutes: 8
---
`if` runs the code between its braces only when the comparison is true. `else` runs when it is not:

```cpp
int rain = 4;
if (rain > 0) {
    std::cout << "Take a coat\n";
} else {
    std::cout << "Leave the coat\n";
}
```

This prints `Take a coat`.

## Your task

A book costs `15`. Read how much money someone has. If it is enough, print `Enjoy the book`.
Otherwise print how much is missing, such as `You need 6 more` for an input of `9`.
