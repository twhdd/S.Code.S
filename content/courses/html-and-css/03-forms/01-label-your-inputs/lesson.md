---
slug: label-your-inputs
title: Label your inputs
minutes: 8
---
A `form` collects information. An `input` is a field to type in, and it has no closing tag. Every field needs
a `label`, the words that say what to type:

```html
<form>
  <p>
    <label for="pet">Your pet's name</label>
    <input type="text" id="pet" name="pet">
  </p>
</form>
```

The label's `for` matches the input's `id`. That joins them: a screen reader reads the label when the field
has focus, and clicking the words puts the cursor in the field. An `id` must be used only once on a page.
`name` is the name the value is sent under.

In this app a form cannot be sent anywhere.

## Your task

Inside the form, add two text fields. Join each label with `for` and `id`, not by putting the input inside
the label.

| Label words | `id` and `name` |
|---|---|
| Your name | `name` |
| Your town | `town` |
