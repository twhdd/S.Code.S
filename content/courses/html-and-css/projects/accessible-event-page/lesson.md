---
slug: accessible-event-page
title: Accessible event page
minutes: 75
kind: final
---
Build an event page that works with a keyboard, a screen reader and a phone. The starter has the words as
plain paragraphs. Give them structure, a form and a look.

## Your task: the structure

1. Set the page title to `Street Arts Weekend`. Link `style.css`, and add the viewport `meta` element in the
   `head`: `<meta name="viewport" content="width=device-width, initial-scale=1">`.
2. Make `Skip to content` the first thing in the body: a link to `#main`.
3. Add a `header` holding the site name and a `nav`. In the `nav`, a `ul` with two links: `Programme` to
   `#programme` and `Sign up` to `#signup`.
4. Put the page's content in `main id="main"`, with one `h1` that says `Street Arts Weekend`.
5. Inside `main`, make two `section` elements. Their `h2` headings are `Programme` with `id="programme"`, and
   `Sign up` with `id="signup"`.
6. In the first section, a table with the caption `What is on`, column headers `Event` and `Day`
   (`scope="col"`), and at least two events, each starting with a row header (`scope="row"`).
7. In the second, a form with:
   - a required text field `id="name"` and a required email field `id="email"`, each with a label joined by
     `for`,
   - a `fieldset` with a `legend`, holding two radio buttons with `id` `sat` and `sun` that share `name="day"`, each with a label,
   - a submit button.
8. Put the last line in a `footer`, with the address linked by `mailto:hello@example.org`.

## Your task: the style

9. `body`: font family `Arial, sans-serif`, `line-height` `1.5`, text colour `#1a1a1a`, background `white`.
10. `main`: `box-sizing: border-box`, `max-width` `640px`, centred with `auto` side margins.
11. The list in the `nav`: no bullets, a flex container with a gap of `16px`.
12. Links, the button and inputs: a solid outline when they have keyboard focus, and none at rest.
13. From `600px` wide up, make the `body` text `18px`, inside a media query. Set no `font-size` anywhere
    outside it.

The preview scrolls when you follow the skip link but does not move focus, as a real browser would.
