---
slug: choose-with-else-if
title: Choose between several
minutes: 8
---
`else if` adds more questions to an `if`. JavaScript asks them from the top, and runs the first
part whose answer is `true`. The last `else` catches everything else:

```javascript
const hour = Number(input());
if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
```

## Your task

Read a temperature. Print `Hot` for 25 or more, `Mild` for 10 or more, and `Cold` otherwise.
If the input is `18`:

```text
Mild
```
