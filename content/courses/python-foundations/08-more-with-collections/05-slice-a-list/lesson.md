---
slug: slice-a-list
title: Take a piece of a list
minutes: 9
---
A **slice** copies part of a list: `items[start:stop]`, where `stop` is not included. Leave a side empty
to go to that end. A negative number counts from the back.

```python
letters = ["a", "b", "c", "d", "e"]
print(letters[1:3])   # ['b', 'c']
print(letters[:2])    # ['a', 'b']
print(letters[-2:])   # ['d', 'e']
```

A slice that asks for more than there is gives what there is.

## Your task

Finish `ends`: return a list holding two slices, the first three items and the last two.
