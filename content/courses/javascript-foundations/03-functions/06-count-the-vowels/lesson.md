---
slug: count-the-vowels
title: A loop inside a function
minutes: 10
---
A function can loop. Keep a count, then return it after the loop has finished:

```javascript
function countSpaces(text) {
  let spaces = 0;
  for (const letter of text) {
    if (letter === " ") {
      spaces += 1;
    }
  }
  return spaces;
}
```

`"xyz".includes(letter)` is true when the letter is one of `x`, `y` or `z`.

## Your task

Complete `countVowels` so that it returns how many of the letters are `a`, `e`, `i`, `o` or `u`.
The words are all in small letters. `countVowels("banana")` returns `3`.
