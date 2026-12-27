---
slug: start-a-page
title: Start a page
minutes: 8
---
A web page is a text file written in **HTML**. HTML marks what each piece of text is with **elements**. Most
elements have an opening tag, some content and a closing tag:

```html
<p>This is a paragraph.</p>
```

A whole page has a fixed outline:

```html
<!doctype html>
<html lang="en">
  <head>
    <title>My garden</title>
  </head>
  <body>
    <h1>My garden</h1>
    <p>Notes on what grows here.</p>
  </body>
</html>
```

The `head` holds facts about the page, and the `body` holds what people see. The `title` is shown on the
browser tab. `lang="en"` is an **attribute**: extra information written inside an opening tag. It tells
screen readers to read the words as English. `h1` is the main heading of the page.

Press **Run** to see your page in the Result panel.

## Your task

- Give the `html` element the attribute `lang="en"`.
- Set the title to `Harbour Bakery`.
- In the body, add an `h1` that says `Harbour Bakery`.
- Under it, add one paragraph that contains the word `bread`.
