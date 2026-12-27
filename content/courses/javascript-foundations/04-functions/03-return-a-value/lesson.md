---
slug: return-a-value
title: Hand a result back
minutes: 9
---
`return` sends a value back to the line that called the function:

```javascript
function half(number) {
  return number / 2;
}

const answer = half(10);
console.log(answer + 1);
```

This prints `6`. Returning is not printing: `console.log` shows text on the screen, while `return`
gives your program a value it can keep using.

## Your task

Complete `triple` so that it returns the number multiplied by 3. `triple(4)` returns `12`.
