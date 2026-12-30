---
slug: bundle-price
title: Price a bundle
minutes: 7
---
C has no default value for a function's parameter, so a missing price is handled in `main` instead. Give the price a value of `3` before you read, then read the count and the price together:

```c fragment
int count = 0;
int each = 3;
scanf("%d %d", &count, &each);
```

`scanf` stores a number only when it reads one. With the input `2` there is no second number, so `each` keeps its `3`. With the input `2 5`, `each` becomes `5`.

## Your task

Write `bundle_price`, which returns `count` times `each`. The input is a count, sometimes followed by a price. The price is `3` when the input has none. Print what `bundle_price` returns. For `2` print `6`, and for `2 5` print `10`.
