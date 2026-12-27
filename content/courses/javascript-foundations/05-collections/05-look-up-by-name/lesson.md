---
slug: look-up-by-name
title: Look things up by name
minutes: 10
---
An **object** holds values under names, inside curly brackets:

```javascript
const ages = { Noor: 31, Theo: 8 };
console.log(ages["Theo"]);
ages["Ines"] = 45;
console.log("Ines" in ages);
```

This prints `8` and then `true`. Square brackets with a name read or change one value, and `in`
asks whether the object has that name.
A name you know in advance can also follow a dot: `ages.Theo` is the same as `ages["Theo"]`.

## Your task

`stock` is an object of item names and counts. Complete `restock` so that it adds `amount` to that
item's count and returns the object. A new item starts at `amount`.
`restock({ apple: 2 }, "apple", 3)` returns `{ apple: 5 }`.
