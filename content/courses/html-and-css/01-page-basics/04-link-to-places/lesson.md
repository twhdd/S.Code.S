---
slug: link-to-places
title: Link to places
minutes: 7
---
A link is an `a` element. Its `href` attribute says where it goes:

```html
<a href="https://example.org/menu">See the menu</a>
<a href="mailto:hello@example.org">Email the cafe</a>
```

An address that starts with `https://` is another page. One that starts with `mailto:` opens an email to
that address.

The words inside the link should say where it leads. Screen readers can list every link on a page, and a list
of "click here" tells nobody anything.

In this app the preview cannot leave your page. Clicking an outside link blanks it until the next **Run**.

## Your task

Turn both list items into links, keeping their words:

- `Opening hours` goes to `https://example.org/hours`.
- `Write to us` opens an email to `desk@example.org`.
