---
slug: offer-choices-and-send
title: Offer choices and send
minutes: 9
---
**Radio buttons** offer one choice from a few. Radios that share a `name` belong together, so picking one
clears the others. `value` is what is sent for the one picked. A `fieldset` groups them, and its `legend`
asks the question:

```html
<fieldset>
  <legend>Size</legend>
  <input type="radio" id="small" name="size" value="small">
  <label for="small">Small</label>
  <input type="radio" id="large" name="size" value="large">
  <label for="large">Large</label>
</fieldset>
```

For longer text use `textarea`, which has a closing tag. A `button` with `type="submit"` sends the form:

```html
<textarea id="story" name="story"></textarea>
<button type="submit">Send</button>
```

A list to pick from is another choice: `select` with an `option` element for each entry.

## Your task

After the name field, add:

1. a `fieldset` with the `legend` `Choose a soup`, holding two radio buttons with `id` `leek` and `squash`.
   Both use `name="soup"`, have a `value` equal to their `id`, and have a label joined with `for`.
2. a `textarea` with `id="note"` and `name="note"`, and a label for it.
3. a button with `type="submit"` that says `Order lunch`.
