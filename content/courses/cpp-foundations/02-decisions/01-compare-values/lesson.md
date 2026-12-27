---
slug: compare-values
title: Ask a yes or no question
minutes: 7
---
A **comparison** asks a question. The answer is a `bool`, which is either `true` or `false`:

| Sign | Question |
|---|---|
| `==` | is it the same? |
| `!=` | is it different? |
| `<` and `<=` | is it less? less or equal? |
| `>` and `>=` | is it more? more or equal? |

```cpp
int cups = 3;
std::cout << std::boolalpha;
std::cout << (cups > 1) << "\n";
std::cout << (cups == 5) << "\n";
```

This prints `true` and then `false`. Without `std::boolalpha`, C++ prints `1` and `0`. Put brackets
around a comparison when you print it.

## Your task

A ride needs a height of at least `120`. Read a height, and print `true` or `false`. If the input is
`135`, print:

```text
true
```
