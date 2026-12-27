---
slug: decide-with-if
title: Choose what to do with if
minutes: 8
---
An `if` lets the program choose between two sets of instructions. The condition goes in
brackets. The instructions to run go in curly brackets, `{ }`:

```javascript
const sky = input();
if (sky === "grey") {
  console.log("Take an umbrella.");
} else {
  console.log("Leave it at home.");
}
```

`===` asks whether two things are the same. A single `=` stores a value, so it cannot be used to
ask a question. Text in a condition needs quotation marks, like `"Saturday"`. Without them,
JavaScript looks for a name called `Saturday`.

The words after `else` run when the condition is false.

Capital letters count. `"saturday"` is not the same as `"Saturday"`.

## Your task

Read a day of the week, typed the way it is spelled, with a capital letter. If the day is
`Saturday`, print `Lie in!`. Otherwise, print `Off to school.`

For example, if the input is `Friday`, the output is:

```text
Off to school.
```
