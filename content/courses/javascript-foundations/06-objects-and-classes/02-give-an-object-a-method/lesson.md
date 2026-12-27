---
slug: give-an-object-a-method
title: Give an object something to do
minutes: 9
---
A function written inside an object is a **method**. Inside it, `this` means the object the method was
called on.

```js
const lamp = {
  room: "hall",
  describe() {
    return `lamp in the ${this.room}`;
  },
};

console.log(lamp.describe());
```

## Your task

Make an object `dog` with the name `Pip` and a method `speak` that returns `Pip says woof`, taking the name
from `this`. Print what `speak` returns.
