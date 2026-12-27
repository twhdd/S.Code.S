---
slug: array-of-objects
title: Look through many objects
minutes: 9
---
Arrays can hold objects. A `for...of` loop gives you one object at a time, and the dot reads its values.

```js
const songs = [
  { title: "Rain", seconds: 190 },
  { title: "Sand", seconds: 150 },
];

for (const song of songs) {
  console.log(song.title);
}
```

## Your task

`oldest` receives an array such as `[{ name: "Bo", age: 3 }, { name: "Mim", age: 7 }]`. Return the **name**
of the oldest pet. The array is never empty.
