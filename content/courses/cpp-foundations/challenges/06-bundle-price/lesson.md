---
slug: bundle-price
title: Price a bundle
minutes: 7
---
A parameter with `=` has a **default**, used when the call leaves that value out:

```cpp
int boxes(int items, int perBox = 6) {
    return items / perBox;
}
```

`boxes(24)` is `4`, and `boxes(24, 8)` is `3`.

## Your task

Write `bundlePrice`, which returns `count` times `each`, where `each` is `3` when left out. The input
is a count, sometimes followed by a price. For `2` print `6`, and for `2 5` print `10`.
