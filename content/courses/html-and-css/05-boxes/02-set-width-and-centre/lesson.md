---
slug: set-width-and-centre
title: Set width and centre
minutes: 8
---
Long lines are tiring to read. `max-width` stops a box growing past a size, while still letting it shrink on
a small screen. A fixed `width` would not shrink.

```css
.panel {
  box-sizing: border-box;
  max-width: 300px;
  margin: 40px auto;
}
```

- `box-sizing: border-box` makes the width include the padding and border, so the box is as wide as you say.
- `margin: 40px auto` puts `40px` above and below, and shares the spare space left and right equally. That
  centres the box.

`div` is a box with no meaning, useful for styling a group.

## Your task

Add to the class `card`:

- `box-sizing: border-box`,
- a `max-width` of `400px`,
- a margin of `24px` above and below, centred with `auto`.

Leave the `body` margin as it is.
