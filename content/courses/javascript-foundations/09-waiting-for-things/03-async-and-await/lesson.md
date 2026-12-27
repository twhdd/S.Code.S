---
slug: async-and-await
title: Wait in ordinary-looking code
minutes: 9
---
`await` pauses until a promise finishes and gives you its result. Inside a function you must mark that
function `async`; in this app you can also use `await` outside any function.

```js
const soon = (value) => new Promise((done) => setTimeout(() => done(value), 50));

async function show() {
  const name = await soon("Rin");
  console.log(name);
}

await show();
```

## Your task

The starter code gives `later(value, ms)`, which finishes with `value` after a wait. Await `later(30, 60)` and
print it, then await `later(12, 10)` and print it, then print their sum.
