---
slug: count-in-a-loop
title: Use the counter
minutes: 8
---
The counter is a variable, so the lines inside the loop can use it. It can start at any number:

```javascript
for (let floor = 4; floor <= 6; floor += 1) {
  console.log(`Floor ${floor}`);
}
```

This prints `Floor 4`, `Floor 5` and `Floor 6`. `<=` means "is less than or equal to", so the last
number is included.

`input()` always gives back text. `Number()` turns text such as `"6"` into the number `6`:

```javascript
const top = Number(input());
```

## Your task

Read a number of steps. Use a `for` loop to print a line for every step, from 1 up to and including
that number. If the input is `4`:

```text
Step 1
Step 2
Step 3
Step 4
```
