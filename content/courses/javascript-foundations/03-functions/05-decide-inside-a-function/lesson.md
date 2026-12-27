---
slug: decide-inside-a-function
title: Make decisions in a function
minutes: 9
---
A function can use `if`. `return` ends the function at once, so no `else` is needed here:

```javascript
function ticket(age) {
  if (age < 12) {
    return "free";
  }
  return "paid";
}
```

`ticket(8)` returns `"free"` and `ticket(30)` returns `"paid"`.

`>=` means "is more than or equal to".

## Your task

A shop charges `5` for delivery, but delivery is free for orders of `50` or more. Complete
`deliveryCost` so that it returns `0` or `5`.
