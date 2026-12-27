---
slug: change-how-boxes-sit
title: Change how boxes sit
minutes: 7
---
A **block** box, such as a paragraph or a list item, starts on a new line and takes the full width. An
**inline** box, such as a link or `strong`, sits in a line of text. `display` changes which one an element
is:

```css
.tag {
  display: inline-block;
}
```

`inline-block` sits in a line, but still takes padding, margin and width like a block. `display: none`
removes an element from the page altogether, for screen readers too.

Menus are often a list, so that the number of links is announced. `list-style-type: none` on the list takes
away its bullets.

## Your task

- Remove the bullets from the `ul` in the `nav`.
- Make its `li` items `inline-block`, so they sit side by side.
- Hide the item with the class `soon`. Pies are not ready.
