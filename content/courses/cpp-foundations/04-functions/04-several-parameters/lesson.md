---
slug: several-parameters
title: Take several values
minutes: 10
---
A function can take more than one parameter, separated by commas. They are matched by **position**:

```cpp
int shelves(int books, int perShelf) {
    return books / perShelf;
}
```

`shelves(40, 8)` is `5`, but `shelves(8, 40)` is `0`. A function can also call another function.

## Your task

A wall is to be painted. Read its width, its height and the price for one square of paint. Write
`area(width, height)` and `cost(width, height, price)`, then print both. For the input `4 3 2`, print:

```text
Area: 12
Cost: 24
```
