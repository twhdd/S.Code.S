---
slug: change-text
title: Tidy up text
minutes: 9
---
Text has methods that give back a changed copy. `trim()` removes spaces at both ends, `toLowerCase()` and
`toUpperCase()` change the case.

```js
const word = "  Maple ";
console.log(word.trim().toUpperCase());
```

This prints `MAPLE`. The original text is not changed.

## Your task

Finish `forms`: remove the spaces around `name`, then return an array with the lower-case and the
upper-case version.
