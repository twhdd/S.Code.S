---
slug: make-a-list
title: Many values, one name
minutes: 8
---
An **array** holds several values in order, inside square brackets:

```javascript
const pets = ["cat", "dog", "fish"];
console.log(pets[0]);
console.log(pets.length);
```

This prints `cat` and then `3`. Counting starts at `0`, so the first value is `pets[0]` and the
last one is `pets[pets.length - 1]`.

## Your task

Complete `ends` so that it returns a new array holding the first and last value of `items`.
`ends(["a", "b", "c"])` returns `["a", "c"]`. The array always has at least one value.
With only one, it is both the first and the last: `ends([7])` returns `[7, 7]`.
