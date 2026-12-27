---
slug: slice-an-array
title: Copy part of an array
minutes: 9
---
`slice(start, stop)` gives a copy of part of an array. `stop` is not included, and a negative number counts
from the back. The array itself does not change.

```js
const letters = ["a", "b", "c", "d", "e"];
console.log(letters.slice(1, 3));
console.log(letters.slice(-2));
```

This prints `["b","c"]` and `["d","e"]`.

## Your task

Finish `ends`: return an array holding two copies, the first three items and the last two.
