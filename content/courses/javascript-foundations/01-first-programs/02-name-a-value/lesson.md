---
slug: name-a-value
title: Give a value a name
minutes: 7
---
A **variable** is a name for a value, so that you can use the value again. In JavaScript you make
one with the word `const` or the word `let`:

```javascript
const drink = "mint tea";
let mood = "tired";
console.log(drink);
mood = "happy";
console.log(mood);
```

Use `const` for a name whose value stays the same. Use `let` for a name whose value you will
change later. Write `let` only once, when you first make the name. To change it after that, write
the name, an `=` sign and the new value.

When you print a name, leave out the quotation marks. Otherwise JavaScript prints the word itself.

## Your task

Make `city` a `const` that holds `Lisbon`. Make `trip` a `let` that starts as `Lisbon`, then change
it to `Porto`. Print `city`, then print `trip`. The output should be:

```text
Lisbon
Porto
```
