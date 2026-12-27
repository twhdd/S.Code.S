---
slug: pass-in-values
title: Pass values in
minutes: 8
---
A function can take a value to work with. Name it between the brackets, with its type. This is a
**parameter**:

```cpp
void shout(std::string word) {
    std::cout << word << "!\n";
}
```

`shout("Stop")` prints `Stop!`, and `shout("Go")` prints `Go!`.

## Your task

Write a function `greet` that takes a name and prints `Good morning, NAME.` Read two names and greet
each of them. For the input `Ana Ben`, print:

```text
Good morning, Ana.
Good morning, Ben.
```
