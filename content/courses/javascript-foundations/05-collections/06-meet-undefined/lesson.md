---
slug: meet-undefined
title: When there is nothing there
minutes: 8
---
JavaScript gives you `undefined` when there is no value: a name an object does not have, a position past
the end of an array, or a `let` that has not been given anything.

```js
const pet = { name: "Miso" };
console.log(pet.age);
console.log(pet.age === undefined);
```

This prints `undefined` and then `true`.

## Your task

Finish `nicknameOf`: return `person.nickname`, or `"none"` when the object has no nickname. An empty
nickname, `""`, is still a nickname, so return it as it is.
