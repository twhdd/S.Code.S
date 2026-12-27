---
slug: add-a-stylesheet
title: Add a stylesheet
minutes: 8
---
**CSS** says how a page looks. It goes in its own file, here `style.css`, and the page points to it with a
`link` in the `head`:

```html
<link rel="stylesheet" href="style.css">
```

A CSS file is a list of **rules**:

```css
p {
  color: green;
}
```

`p` is the **selector**: it picks which elements the rule is for, here every paragraph. Between the braces
are **declarations**, each a **property**, a colon, a **value** and a semicolon. `color` is the colour of the
text. Text between `/*` and `*/` is a comment.

The tabs above the editor switch between your files. The preview here applies `style.css` even without the
link, but a real browser does not, so always add it.

## Your task

- In `index.html`, add the `link` to `style.css` inside the `head`.
- In `style.css`, write a rule that makes the `h1` text `navy`.
