---
slug: make-a-class
title: Describe a kind of object once
minutes: 9
---
A **class** is a pattern for making objects of one kind. `constructor` runs for each new object and stores
its values on `this`. `new` makes the object.

```js
class Cup {
  constructor(drink) {
    this.drink = drink;
  }

  label() {
    return `cup of ${this.drink}`;
  }
}

console.log(new Cup("tea").label());
```

## Your task

Make a class `Book` with a `title` and `pages`, and a method `describe` that returns text such as
`Dune: 500 pages`. Create a book called `Emma` with `300` pages and print its description.
