---
slug: loop-over-a-list
title: Work through an array
minutes: 10
---
`for...of` walks through an array too, one value on each turn:

```javascript
const times = [12, 9, 15];
let longest = 0;
for (const time of times) {
  if (time > longest) {
    longest = time;
  }
}
console.log(longest);
```

This prints `15`.

## Your task

Complete `average` so that it returns the total of the scores divided by how many there are. An
empty array has no average, so return `0` for it. `average([2, 4, 6])` returns `4`.
