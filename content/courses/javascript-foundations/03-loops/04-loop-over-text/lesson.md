---
slug: loop-over-text
title: Go through text letter by letter
minutes: 8
---
A `for...of` loop walks through text, one character at a time. There is no counter to manage:

```javascript
for (const letter of "hut") {
  console.log(letter);
}
```

This prints `h`, `u` and `t` on separate lines. On each turn, `letter` holds the next character.
You can put an `if` inside a loop, and compare with `===` as before.

## Your task

Read a word, and use a `for...of` loop to count how many times the small letter `e` appears in it. A
capital `E` does not count. Print the count. If the input is `cheese`:

```text
3
```
