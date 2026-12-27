---
slug: name-the-regions
title: Name the regions
minutes: 8
---
Most pages have the same regions. HTML has an element for each, so that browsers and screen readers can tell
them apart:

```html
<header>
  <p>Site name</p>
  <nav>
    <a href="#news">News</a>
  </nav>
</header>
<main>
  <h1>Today</h1>
</main>
<footer>
  <p>Contact details</p>
</footer>
```

- `header` introduces the page.
- `nav` holds the main links.
- `main` holds what this page is about. Use it once.
- `footer` closes the page.

A link whose `href` starts with `#` jumps to the element with that `id`. Here `href="#songs"` leads to
`id="songs"`. The preview scrolls there but does not move keyboard focus.

## Your task

Wrap the existing lines, without rewriting them:

- Put the choir name and the two links in a `header`, with the two links inside a `nav`.
- Put everything from the `h1` to `Mondays at seven.` in one `main`.
- Put the last paragraph in a `footer`.
