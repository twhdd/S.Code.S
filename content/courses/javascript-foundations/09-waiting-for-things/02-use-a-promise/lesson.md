---
slug: use-a-promise
title: Say what happens afterwards
minutes: 9
---
A **promise** stands for a result that will arrive later. `then` takes the function to run when it does.

```js
const soon = new Promise((done) => setTimeout(done, 100));
soon.then(() => console.log("arrived"));
console.log("waiting");
```

This prints `waiting`, then `arrived`. `new Promise` hands you `done`, which you call, or pass on, to say the
result is in.

## Your task

Write a function `wait(ms)` that returns a promise which finishes after `ms` milliseconds. Print `boiling`,
then use `wait(50).then(...)` to print `tea is ready`, and print `fetch a cup` without waiting.
