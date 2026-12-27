---
slug: change-an-object
title: Change what an object holds
minutes: 9
---
A method can change the object's own values. Each object keeps its own copy.

```js
class Counter {
  constructor() {
    this.count = 0;
  }

  tick() {
    this.count += 1;
  }
}

const door = new Counter();
door.tick();
door.tick();
console.log(door.count);
```

This prints `2`.

## Your task

Give `Account` a method `deposit` that adds an amount to `balance`. Finish `balanceAfter` so it makes one
account, deposits every amount in the array and returns the balance.
