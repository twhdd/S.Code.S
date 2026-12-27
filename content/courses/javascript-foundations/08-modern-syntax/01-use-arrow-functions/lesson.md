---
slug: use-arrow-functions
title: Write functions the short way
minutes: 9
---
An **arrow function** is a shorter way to write a function. With one expression after `=>`, its value is
returned without writing `return`.

```js
const triple = (n) => n * 3;
const area = (w, h) => {
  return w * h;
};
console.log(triple(4), area(2, 5));
```

With curly brackets you need `return` again.

## Your task

Write two arrow functions: `double`, which returns a number times two, and `greet`, which returns text such
as `Hi, Sam!`.
