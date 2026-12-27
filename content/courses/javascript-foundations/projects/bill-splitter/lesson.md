---
slug: bill-splitter
title: Bill splitter
minutes: 75
kind: final
---
Friends share a meal and need to split the bill.

Each thing ordered is an object: `{ person: "Ana", price: 4 }`. You can read a value from an object
with a dot, so `item.price` means the same as `item["price"]`. `Math.ceil` rounds a number **up**
to a whole number: `Math.ceil(2.2)` is `3`.

## Your task

Write four functions:

- `billTotal(items)` returns the sum of all the prices. An empty bill totals `0`.
- `withTip(total, percent)` returns the total with that percentage added as a tip. `percent` is `10`
  when it is left out. `withTip(40)` returns `44`.
- `sharePerPerson(total, people)` returns each person's equal share, rounded up to a whole number.
  With `0` people, return `0`.
- `totalsByPerson(items)` returns an object with each person's name and the sum of what they
  ordered. For Ana 4, Ben 5 and Ana 3 it returns `{ Ana: 7, Ben: 5 }`.
