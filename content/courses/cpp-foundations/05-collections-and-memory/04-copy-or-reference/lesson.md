---
slug: copy-or-reference
title: A copy or the original
minutes: 11
---
A parameter is normally a **copy**. Changing it leaves the caller's variable alone. With `&` after the
type, the parameter is a **reference**: another name for the caller's variable.

```cpp
void emptyCopy(int cups) { cups = 0; }
void emptyReal(int& cups) { cups = 0; }

int main() {
    int cups = 3;
    emptyCopy(cups);   // cups is still 3
    emptyReal(cups);   // cups is now 0
}
```

## Your task

Read a score. Write `tryBonus`, which adds `5` to a copy, and `addBonus`, which adds `5` to the
original. Call `tryBonus` and print the score, then call `addBonus` and print it again. For the input
`10`, print:

```text
10
15
```
