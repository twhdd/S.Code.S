---
slug: pick-from-a-list
title: Keep only what you want
minutes: 10
---
To pick values out, start with an empty array, and push the ones you want:

```javascript
const words = ["oak", "willow", "elm"];
const short = [];
for (const word of words) {
  if (word.length === 3) {
    short.push(word);
  }
}
console.log(short);
```

This prints `["oak","elm"]`.

## Your task

A score of `50` or more is a pass. Complete `passing` so that it returns an array of only the
passing scores, in the same order.
