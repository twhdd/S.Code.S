---
slug: join-text
title: Put values inside text
minutes: 7
---
A **template literal** is text between backticks (`` ` ``), with gaps that JavaScript fills in.
Put each variable name inside `${` and `}`:

```javascript
const animal = "otter";
const legs = 4;
console.log(`An ${animal} has ${legs} legs`);
```

This prints `An otter has 4 legs`. The text has to sit between backticks. Quotation marks do not
fill in the gaps, so `"An ${animal}"` prints the dollar sign and the name as they are typed.

## Your task

The starter code holds a city and a number of days in two constants. Use a template literal to
print this sentence, with the values put in:

```text
We will be in Lisbon for 3 days.
```
