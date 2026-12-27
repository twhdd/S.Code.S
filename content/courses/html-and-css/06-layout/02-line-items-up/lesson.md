---
slug: line-items-up
title: Line items up
minutes: 9
---
A flex container places its items along a line, the **main axis**, which runs left to right unless you change
it.

```css
.row {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-wrap: wrap;
}
```

- `justify-content` shares out spare space along the line: `flex-start`, `center`, `flex-end`,
  `space-between` or `space-around`.
- `align-items` places items across the line, here from top to bottom: `flex-start`, `center`, `flex-end` or
  `stretch`.
- `flex-wrap: wrap` lets items move to a new line when they do not fit.
- `flex-direction: column` turns the main axis to run downwards.
- `flex-grow: 1`, set on an **item**, lets it take up a share of the spare space.

## Your task

- Make `.bar` a flex container with the name at one end and the menu at the other (`space-between`), both
  centred across the line (`align-items`).
- Make `.walks` a flex container that wraps, with a gap of `12px`.
- Give each `.walk` a `flex-grow` of `1`.
