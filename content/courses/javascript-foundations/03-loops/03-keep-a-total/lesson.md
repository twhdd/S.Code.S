---
slug: keep-a-total
title: Keep a running total
minutes: 8
---
To add things up, make a variable **before** the loop and add to it on each turn. It changes, so
make it with `let`. `points += 10` is short for `points = points + 10`:

```javascript
let points = 0;
for (let level = 1; level <= 3; level += 1) {
  points += 10;
}
console.log(points);
```

This prints `30`. The `console.log` is after the loop, so it runs once.

## Your task

You save coins: 1 coin on the first day, 2 on the second, 3 on the third, and so on. Read the number
of days, add the coins up with a `for` loop, and print how many you have saved altogether. If the
input is `4`, that is 1 + 2 + 3 + 4:

```text
10
```
