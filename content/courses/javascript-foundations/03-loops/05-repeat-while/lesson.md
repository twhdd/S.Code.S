---
slug: repeat-while
title: Repeat until something changes
minutes: 9
---
A `while` loop keeps going **as long as** its condition is true. Use it when you do not know how
many turns you need. Something inside the loop must change the answer, or it never ends:

```javascript
let cups = 0;
while (cups < 3) {
  cups += 1;
  console.log(`Cup ${cups}`);
}
```

To count down instead, `n -= 1` is short for `n = n - 1`, and `>` means "is more than". If a
program does run for ever, press **Stop**.

## Your task

Read a number. Count down from it to 1 with a `while` loop, then print `Go!`. If the input is `3`:

```text
3
2
1
Go!
```
