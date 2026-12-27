---
slug: stop-with-break
title: Leave a loop when you are done
minutes: 10
---
`while (true)` loops until you leave it. `break` leaves the loop at once:

```javascript
while (true) {
  const word = input();
  if (word === "quit") {
    break;
  }
  console.log(`You said ${word}`);
}
```

When you add up numbers that you read, turn each one into a number with `Number()` first.
Otherwise `+` joins the text together, and `"3"` and `"4"` make `"34"`.

## Your task

Add up a bill. Read prices, one at a time, in a `while (true)` loop, and `break` when the price is
`0`. Each price goes on its own line of the input. Then print `Total: ` and the sum. If the inputs
are `3`, `4` and `0`:

```text
Total: 7
```
