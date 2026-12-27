---
slug: use-random-numbers
title: Leave something to chance
minutes: 9
---
`Math.random()` gives a number from `0` up to, but never including, `1`. To get a whole number in a range,
multiply, round down with `Math.floor`, then shift.

```js
const card = Math.floor(Math.random() * 13) + 1;   // 1 to 13
console.log(card);
```

The result changes from run to run, so a program that tests chance checks what must always be true.

## Your task

Roll a die 100 times in a `for` loop. Each roll is a whole number from `1` to `6`. Print `true` if every roll was a whole
number in that range.
