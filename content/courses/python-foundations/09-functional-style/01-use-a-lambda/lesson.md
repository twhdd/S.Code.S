---
slug: use-a-lambda
title: Write a small function in place
minutes: 9
---
A **lambda** is a short function without a name: `lambda x: x * 2` takes `x` and gives back `x * 2`. It is
handy where another function asks for one, such as the `key` of `sorted`.

```python
pairs = [["pear", 3], ["fig", 1]]
print(sorted(pairs, key=lambda pair: pair[1]))
```

`sorted` calls the lambda on each item and orders the items by what it returns.

## Your task

Finish `by_length`: return the names ordered from shortest to longest. Use a lambda as the key.
