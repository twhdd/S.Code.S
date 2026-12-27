---
slug: unpack-and-spread
title: Spread arrays out and unpack them
minutes: 9
---
`...` **spreads** an array's items into a new one. On the left of `=`, square brackets **unpack** items into
names, and `...name` there collects what is left.

```js
const all = [...["a", "b"], ...["c"]];
const [head, ...tail] = all;
console.log(head, tail);
```

This prints `a ["b","c"]`. `{ head, tail }` is short for `{ head: head, tail: tail }`.

## Your task

Finish `leaderAndRest`: join the two arrays with `...`, then unpack the result to take the first item as `leader` and the others as `rest`, and
return both in an object.
