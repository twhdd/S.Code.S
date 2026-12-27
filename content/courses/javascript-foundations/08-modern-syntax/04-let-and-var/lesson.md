---
slug: let-and-var
title: Read older code with var
minutes: 9
---
Older code makes names with `var`. A `var` belongs to the whole function, not to the block it is in:

```js
if (true) {
  var old = 1;
  let now = 2;
}
console.log(old);
```

This prints `1`. Reading `now` there would be an error. In a loop, `var` makes **one** name that every
round shares, while `let` makes a new one each round. Use `const` and `let` in new code.

## Your task

`turnNumbers(3)` should return `[1, 2, 3]`, but it returns `[4, 4, 4]`: every saved function reads the
same `turn`. Fix the loop.
