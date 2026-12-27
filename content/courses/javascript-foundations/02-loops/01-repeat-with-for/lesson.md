---
slug: repeat-with-for
title: Repeat lines with a for loop
minutes: 8
---
A **loop** runs the same lines more than once. A `for` loop counts the turns for you:

```javascript
for (let turn = 0; turn < 5; turn += 1) {
  console.log("Tick");
}
console.log("Ding!");
```

The brackets hold three parts, separated by semicolons:

- `let turn = 0` makes a counter, once, before the first turn.
- `turn < 5` is asked before every turn. `<` means "is less than". The loop goes on while the
  answer is yes.
- `turn += 1` adds 1 to the counter after every turn. It is short for `turn = turn + 1`.

So `turn` goes 0, 1, 2, 3, 4, and `Tick` is printed five times. The lines in curly brackets
repeat. The line after them runs once.

## Your task

Use a `for` loop to print `Hop` three times. Then print `Splash` once:

```text
Hop
Hop
Hop
Splash
```
