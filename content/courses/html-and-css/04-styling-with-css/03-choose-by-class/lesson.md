---
slug: choose-by-class
title: Choose by class
minutes: 7
---
A selector like `p` styles every paragraph. To style only some, give them a **class** in the HTML:

```html
<p class="tip">Water in the morning.</p>
```

In CSS, a class selector is a dot and the class name:

```css
.tip {
  color: darkgreen;
}
```

Many elements can share a class, and one element can have several, separated by spaces:
`class="tip large"`. The dot belongs only in the CSS.

## Your task

- Give the paragraphs about candles and about opening time the class `notice`.
- Make everything with that class `maroon`. The first paragraph keeps its colour.
