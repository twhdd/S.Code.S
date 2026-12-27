---
slug: fit-narrow-screens
title: Fit narrow screens
minutes: 9
---
Phones are narrow. First, tell the browser to use the real width of the screen, in the `head`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Then write CSS for narrow screens first, and add rules for wider ones inside a **media query**:

```css
@media (min-width: 700px) {
  .menu {
    display: flex;
  }
}
```

The rules inside apply only while the window is at least `700px` wide.

The preview in this app is narrower than the screen the checks use, which is 1024 pixels wide. A media query
can therefore be off in the preview and on for the check.

## Your task

- Add the viewport `meta` element above to the `head`.
- On narrow screens the stalls stay stacked, as they are now. From `600px` up, put them side by side: inside a
  media query, make `.stalls` a flex container with a gap of `16px`.
- Do not use `display` anywhere outside the media query.
