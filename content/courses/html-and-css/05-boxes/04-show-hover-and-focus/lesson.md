---
slug: show-hover-and-focus
title: Show hover and focus
minutes: 8
---
A **pseudo-class** picks an element while it is in some state:

```css
button:hover {
  background-color: gold;
}

button:focus-visible {
  outline: 3px dashed purple;
}
```

`:hover` matches while a pointer is over the element. `:focus-visible` matches the element you have reached
with the keyboard, usually with the Tab key. An `outline` is a line drawn around a box without moving
anything.

People who do not use a mouse need to see where they are. Never remove the outline without putting something
as clear in its place.

The checks can see that your rules are there and that the page looks the same at rest. Try the states
yourself in the preview.

## Your task

- When a pointer is over the link, remove its underline with `text-decoration: none`.
- When the link or the button has keyboard focus, draw a `3px` `solid` `darkorange` outline.

At rest the link stays underlined and nothing has an outline.
