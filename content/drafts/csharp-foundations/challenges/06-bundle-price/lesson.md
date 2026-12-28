---
slug: bundle-price
title: Price a bundle
minutes: 7
---
A parameter can have a default value, written with `=` after its type. A caller can leave it out, and the default is used.
For example `int Price(int count, int each = 3)` lets you call `Price(2)`, which uses 3 for `each`.

## Your task

Write a method `Price` that returns `count` times `each`, where `each` is `3` when it is left out. The input is a count,
sometimes followed by a price. For `2` print `6`, and for `2 5` print `10`.
