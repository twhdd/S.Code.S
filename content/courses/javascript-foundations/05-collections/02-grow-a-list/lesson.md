---
slug: grow-a-list
title: Add to an array
minutes: 8
---
`push` adds a value to the end of an array:

```javascript
const queue = ["Sam"];
queue.push("Mina");
console.log(queue.length);
console.log(queue[1]);
```

This prints `2` and then `Mina`. A `const` array can still grow: `const` only stops the name being
given a different array.

## Your task

Complete `addItem` so that it adds the item to the end of the basket and then returns the basket.
`addItem(["milk"], "bread")` returns `["milk", "bread"]`.
