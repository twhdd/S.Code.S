---
slug: do-arithmetic
title: Let JavaScript do the sums
minutes: 7
---
JavaScript works with numbers as well as text. Numbers have no quotation marks.

| Sign | Meaning |
|---|---|
| `+` | add |
| `-` | take away |
| `*` | multiply |
| `/` | divide |

```javascript
const boxes = 3;
const eggsInABox = 6;
console.log(boxes * eggsInABox);
```

This prints `18`. Division can give a decimal part: `7 / 2` prints `3.5`.

`*` and `/` are worked out before `+` and `-`, as in school maths, so `2 + 3 * 4` gives `14`.
Brackets change the order: `(2 + 3) * 4` gives `20`.

Two more signs: `**` raises to a power, so `2 ** 3` is `8`. `%` gives the remainder after dividing, so
`7 % 3` is `1`.

## Your task

Three boxes each hold 8 cookies, and 2 loose cookies are left over. The starter code holds these
numbers, and the number of friends, in constants. Store the total number of cookies in a constant
called `total`. Print `total`, then print how many cookies each friend gets when `total` is shared
between the friends. The output should be:

```text
26
6.5
```
