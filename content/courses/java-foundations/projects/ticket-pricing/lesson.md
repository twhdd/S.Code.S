---
slug: ticket-pricing
title: Ticket pricing
minutes: 45
kind: checkpoint
---
A cinema sells tickets by age, and gives a discount to large groups. This checkpoint brings together input, decisions,
arrays and methods from the first three chapters. You have most of what you need already.

**One idea to carry in.** A method can hold a rule, and `main` can call it once for each person. Put the rule in
a method that takes an age and returns a price, so the rule is in one place:

```java fragment
static int priceFor(int age) {
    if (age < 5) {
        return 0;
    }
    return 500;
}
```

The starter uses `trim()`, which removes spaces from both ends of a `String`.

## Your task

The input starts with how many people there are (at least 1). The second line holds that many ages, each a whole
number from 0 to 120, separated by spaces.

The prices in pence are:

- under 5: free, so 0
- 5 to 15: 500
- 16 to 64: 1000
- 65 and over: 700

A group of 4 or more people gets 10 per cent off the subtotal. The discount is a tenth of the subtotal, with any
remainder dropped. A group of 3 or fewer gets no discount.

Print three lines:

- `Subtotal: N`, the total of the prices before any discount
- `Discount: N`, the discount, which is 0 for a group of 3 or fewer
- `Total: N`, the subtotal minus the discount

For the input:

```text input
3
4 10 70
```

the output is:

```text
Subtotal: 1200
Discount: 0
Total: 1200
```

Print nothing else.
