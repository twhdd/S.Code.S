---
slug: map-and-filter
title: Change and pick without a loop
minutes: 9
---
`map` calls a function on every item and returns a new array of the results. `filter` keeps the items for
which the function gives `true`.

```js
const words = ["oak", "maple", "fir"];
console.log(words.map((word) => word.length));
console.log(words.filter((word) => word.length === 3));
```

This prints `[3,5,3]` and `["oak","fir"]`.

## Your task

Finish `evenSquares`: keep the even numbers, then return the square of each. Use `filter` and `map`.
