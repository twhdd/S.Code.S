---
slug: shape-the-text
title: Shape the text
minutes: 7
---
These properties change how text reads:

```css
body {
  font-family: Arial, sans-serif;
  line-height: 1.5;
}

h2 {
  font-size: 32px;
  text-align: center;
}
```

- `font-family` lists typefaces in order of choice. End with a general kind, such as `serif` or
  `sans-serif`, which every device has.
- `font-size` needs a unit. `px` is a small fixed step. `16px` is the usual size of body text.
- `line-height` is the space each line takes. A plain number multiplies the font size, and about `1.5` is
  comfortable to read.
- `text-align` can be `left`, `right` or `center`, in that spelling.

## Your task

- Give the `body` the font family `Georgia, serif` and a `font-size` of `20px`.
- Give the `body` a `line-height` of `1.5`.
- Centre the text of the `h1`.
- Give the class `small` a `font-size` of `16px`.
