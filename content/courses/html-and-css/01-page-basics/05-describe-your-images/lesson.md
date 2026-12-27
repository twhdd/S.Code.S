---
slug: describe-your-images
title: Describe your images
minutes: 7
---
An `img` element shows a picture. It has no closing tag. `src` says where the picture comes from:

```html
<img src="..." alt="A grey cat asleep on a chair">
```

`alt` is the text used in place of the picture: by screen readers, and when the picture does not load. Say
what matters about the picture, in a few words.

Some pictures are only decoration. Give those an empty value, `alt=""`, so that screen readers skip them.
Leaving `alt` out is not the same: the reader may then read the file's address aloud.

The pictures here are written inside the `src` itself, because a page in this app cannot load files from
elsewhere. You do not need to change them.

## Your task

Each has an `id`, an attribute that names one element.

- The picture with `id="sun"` carries meaning. Give it an `alt` that contains the word `sun`.
- The picture with `id="wave"` is decoration. Give it an empty `alt`.
