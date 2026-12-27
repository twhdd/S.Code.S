---
slug: pass-in-values
title: Pass values into a function
minutes: 8
---
A **parameter** is a name in the brackets of a function. Each call gives it a value:

```javascript
function feed(pet) {
  console.log(`Dinner time, ${pet}!`);
}

feed("Biscuit");
feed("Pickle");
```

This prints `Dinner time, Biscuit!` and then `Dinner time, Pickle!`.

## Your task

Complete the function `greet` so that it prints a greeting for the name it is given. Put the name
in with `${name}` inside backticks. Call `greet` with `"Ada"` and then with `"Lin"`:

```text
Hello, Ada!
Hello, Lin!
```
