---
slug: compare-values
title: Ask a yes or no question
minutes: 7
---
A **comparison** asks a question, and the answer is `true` or `false`:

| Sign | Question |
|---|---|
| `===` | is it the same? |
| `!==` | is it different? |
| `<` | is it less than? |
| `<=` | is it less than or equal to? |
| `>` | is it more than? |
| `>=` | is it more than or equal to? |

```javascript
const cups = 3;
console.log(cups > 1);
console.log(cups === 5);
```

This prints `true` and then `false`.

`input()` always gives back text. `Number()` turns text such as `"6"` into the number `6`.

## Your task

Read an age, and print whether it is at least 13. If the input is `14`, print:

```text
true
```
