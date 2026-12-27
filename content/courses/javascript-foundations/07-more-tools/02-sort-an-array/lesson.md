---
slug: sort-an-array
title: Put numbers in order
minutes: 9
---
`sort()` puts an array in order. Left alone, it compares items as **text**, so `10` comes before `9`. For
numbers, give it a function that subtracts one from the other.

```js
const scores = [8, 30, 4];
scores.sort((a, b) => b - a);
console.log(scores);
```

This prints `[30,8,4]`, largest first. The short function `(a, b) => b - a` says which of two items goes
first: a negative result puts `a` first. Turn it round, `a - b`, for smallest first.

## Your task

Finish `inOrder`: return the numbers sorted from smallest to largest.
