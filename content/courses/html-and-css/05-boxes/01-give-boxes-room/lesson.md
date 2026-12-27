---
slug: give-boxes-room
title: Give boxes room
minutes: 8
---
Every element is a box. From the inside out it has its content, then **padding** (space inside), then a
**border**, then **margin** (space outside). Backgrounds colour the padding but not the margin.

```css
.box {
  padding: 8px;
  border: 4px dashed navy;
  border-radius: 12px;
}
```

`padding: 8px` sets all four sides. `padding: 8px 20px` sets top and bottom, then left and right. One side
can be set alone, as in `padding-left`. `border` takes a width, a style (`solid`, `dashed`, `dotted`) and a
colour. Without a style there is no border. `border-radius` rounds the corners.

## Your task

Style the class `card`:

- `16px` of padding on every side,
- a `2px` `solid` `navy` border,
- corners rounded by `8px`.
