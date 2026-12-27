---
slug: several-parameters
title: More than one value
minutes: 9
---
A function can have several parameters, separated by commas. A parameter with `=` has a default,
used when the call leaves it out:

```javascript
function label(item, count = 1) {
  return `${count} x ${item}`;
}

console.log(label("pear", 3));
console.log(label("fig"));
```

This prints `3 x pear` and then `1 x fig`.

A name made of two words, like `totalPrice`, is usually written with a capital letter for the
second word.

## Your task

Complete `totalPrice` so that it returns the price times the quantity. Give `quantity` a default of
`1`. `totalPrice(4, 3)` returns `12`, and `totalPrice(7)` returns `7`.
