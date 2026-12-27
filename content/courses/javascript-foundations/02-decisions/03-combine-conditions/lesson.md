---
slug: combine-conditions
title: Ask two things at once
minutes: 9
---
`&&` means **and**: both questions must be `true`. `||` means **or**: at least one must be `true`.

```javascript
const day = input();
const sunny = input();
if (day === "Sunday" && sunny === "yes") {
  console.log("Picnic");
}
if (day === "Saturday" || day === "Sunday") {
  console.log("Weekend");
}
```

Each side needs a whole question. Write `day === "Saturday" || day === "Sunday"`, not
`day === "Saturday" || "Sunday"`.

## Your task

A museum gives a cheaper ticket to people under 16, and to people who are 65 or over. Read an age.
Print `Half price` for them, and `Full price` for everyone else. If the input is `70`:

```text
Half price
```
