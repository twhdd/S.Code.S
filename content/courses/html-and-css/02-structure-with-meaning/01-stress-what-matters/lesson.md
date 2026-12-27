---
slug: stress-what-matters
title: Stress what matters
minutes: 6
---
Some elements sit inside a line of text:

```html
<p>Do <strong>not</strong> touch the oven. I <em>really</em> mean it.<br>
Thank you.</p>
```

- `strong` marks words that are important, such as a warning. It usually looks bold.
- `em` marks words you would stress when speaking. It usually looks slanted.
- `br` starts a new line. It has no closing tag. Use it only where the line break is part of the text, not to
  add space between parts of a page.

Elements go inside each other, but must close in reverse order: `<p><em>text</em></p>`.

## Your task

- Mark the words `do not run` as important with `strong`.
- Add the word `always` before `swim`, and stress it with `em`.
- Put a `br` after `Hats are optional.` so the next sentence starts on its own line.
