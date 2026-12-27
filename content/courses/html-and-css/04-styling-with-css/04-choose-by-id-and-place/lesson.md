---
slug: choose-by-id-and-place
title: Choose by id and place
minutes: 8
---
An `id` names one element, and its selector is `#` and the name:

```css
#welcome {
  color: teal;
}
```

Two selectors with a space between them pick by **place**. `footer a` means every `a` somewhere inside a
`footer`, and no other links:

```css
footer a {
  color: white;
}
```

A comma lists several selectors for one rule: `h1, h2 { color: navy; }`.

## Your task

- Give the first paragraph in `main` the `id` `intro`, and make it `darkgreen`.
- Make only the links inside `nav` `maroon`. The link in the paragraph keeps its colour.
- With one rule, make both the `h1` and the `h2` headings `navy`.
