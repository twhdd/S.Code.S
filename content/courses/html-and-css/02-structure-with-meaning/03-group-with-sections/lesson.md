---
slug: group-with-sections
title: Group with sections
minutes: 7
---
Inside `main`, two elements group content:

- `section` is one part of the page about one topic. It normally starts with a heading.
- `article` is something that still makes sense on its own, such as a news story, a recipe or a review.

```html
<section>
  <h2>Reviews</h2>
  <article>
    <h3>Great bread</h3>
    <p>I come every week.</p>
  </article>
</section>
```

The heading goes **inside** the group it names. When no element fits, HTML also has `div`, a box with no
meaning of its own.

## Your task

- Make two `section` elements: one for `What we fix` with its paragraph, and one for all of the stories.
- Inside the second, put each story in its own `article`, with its `h3` and paragraph.
