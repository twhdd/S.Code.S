---
slug: read-a-number
title: Read a number
minutes: 8
---
`std::cin` reads what is typed into the input box. The `>>` points from `std::cin` into a variable:

```cpp
int age = 0;
std::cin >> age;
std::cout << "Next year: " << age + 1 << "\n";
```

If the input is `30`, this prints `Next year: 31`. Because `age` is an `int`, the text is turned into
a number for you.

Print only what the task asks for. A question such as "How old are you?" would count as output.

## Your task

A ticket costs `8`. Read how many tickets someone wants, and print the total. If the input is `3`,
print:

```text
Total: 24
```
