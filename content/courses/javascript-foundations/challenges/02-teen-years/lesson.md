---
slug: teen-years
title: Is it a teen age
minutes: 6
---
A comparison is already `true` or `false`, so it can be returned as it is:

```javascript
function isSmall(number) {
  return number > 0 && number < 10;
}
```

## Your task

Complete `isTeen` so that it returns `true` when `age` is from 13 up to and including 19, and
`false` otherwise.

`isTeen(13)` returns `true`, and `isTeen(20)` returns `false`.
