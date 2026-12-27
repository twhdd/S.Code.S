---
slug: remove-items
title: Take items out of an array
minutes: 9
---
`pop()` removes the last item, `shift()` removes the first, and `splice(index, count)` removes `count`
items starting at `index`. All three change the array.

```js
const queue = ["ana", "bo", "cy", "di", "ed"];
queue.pop();          // ed is gone
queue.shift();        // ana is gone
queue.splice(1, 1);   // cy is gone
console.log(queue);
```

This leaves `bo` and `di`. Positions count from `0`.

## Your task

Finish `trim`: remove the last item, then the first, then the item that is now at position `1`. Return the
array.
