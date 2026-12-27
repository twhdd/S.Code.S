---
slug: grow-a-vector
title: Grow a vector
minutes: 11
---
A vector can start empty and grow. `push_back` adds a value to the end:

```cpp
std::vector<int> queue;
queue.push_back(12);
queue.push_back(5);
std::cout << queue.size() << "\n";
```

This prints `2`. A `for` loop can then visit every value: `for (int number : queue)`.

## Your task

The input starts with how many scores follow (at least 1), then the scores. Put them in a vector, then
print their total and the largest one. For the input `3 4 11 6`, print:

```text
Total: 21
Largest: 11
```
