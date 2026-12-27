---
slug: ask-for-the-right-thing
title: Ask for the right thing
minutes: 7
---
The `type` of an input says what it is for. The browser then helps: a phone shows a suitable keyboard, and
some mistakes are caught before the form is sent.

```html
<input type="email">
<input type="number" min="1" max="10">
<input type="checkbox">
<input type="password">
<input type="date">
```

`min` and `max` limit a number. `required` is an attribute with no value: the form cannot be sent while that
field is empty.

```html
<input type="date" id="when" name="when" required>
```

## Your task

All three fields are plain text boxes. Change them:

- The `email` field takes an email address and is required.
- The `pots` field takes a number, at least 1, and is required.
- The `news` field is a checkbox and is not required.
