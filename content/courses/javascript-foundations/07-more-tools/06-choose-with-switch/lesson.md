---
slug: choose-with-switch
title: Choose among many values
minutes: 9
---
`switch` compares one value with several `case` values. `break` leaves the switch; without it, the code
carries on into the next case. `default` runs when nothing matched.

```js
const light = "amber";

switch (light) {
  case "red":
    console.log("stop");
    break;
  case "amber":
    console.log("wait");
    break;
  default:
    console.log("go");
}
```

## Your task

The input is a day number. Print `Monday` for `1`, `Tuesday` for `2`, `Wednesday` for `3` and
`another day` for anything else. Use `switch`.
