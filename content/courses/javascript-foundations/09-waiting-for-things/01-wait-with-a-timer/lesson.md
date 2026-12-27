---
slug: wait-with-a-timer
title: Run something later
minutes: 9
---
`setTimeout(function, milliseconds)` asks for a function to run after a wait. The program does not stop:
the lines after it run straight away.

```js
console.log("one");
setTimeout(() => {
  console.log("three");
}, 100);
console.log("two");
```

This prints `one`, `two`, `three`.

## Your task

Print `start`, then `end`, then `later`, where `later` is printed by a timer that you set **before** the line
that prints `end`.
