## A page

```html
<!doctype html>
<html lang="en">
  <head>
    <title>Page title</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="style.css">
  </head>
  <body></body>
</html>
```

## Text, lists and links

```html
<h1>Main heading</h1>              <!-- then h2, h3, without skipping -->
<p>Text with <strong>weight</strong> and <em>stress</em><br></p>
<ul><li>any order</li></ul>
<ol><li>first step</li></ol>
<a href="https://example.org">Words that say where it goes</a>
<a href="mailto:you@example.org">Email us</a>
<a href="#visit">Jump to id="visit"</a>
<img src="..." alt="What matters">  <!-- alt="" for decoration -->
```

## Regions

```html
<header><nav></nav></header>
<main><section><article></article></section></main>
<footer></footer>
```

## Tables

```html
<table>
  <caption>Name of the table</caption>
  <tr><th scope="col">Column</th></tr>
  <tr><th scope="row">Row</th><td>Value</td></tr>
</table>
```

## Forms

```html
<label for="email">Email</label>
<input type="email" id="email" name="email" required>
<input type="number" min="1" max="10">
<input type="checkbox">
<fieldset>
  <legend>Question</legend>
  <input type="radio" id="a" name="pick" value="a"> <label for="a">A</label>
</fieldset>
<textarea id="note" name="note"></textarea>
<button type="submit">Send</button>
```

## Selectors

```css
p { }              /* every p */
.tip { }           /* class="tip" */
#intro { }         /* id="intro" */
nav a { }          /* links inside nav */
h1, h2 { }         /* both */
a:hover { }        /* pointer over it */
a:focus-visible { outline: 3px solid darkorange; }
```

## Text and colour

```css
color: #1a1a1a;
background-color: ivory;
font-family: Georgia, serif;
font-size: 18px;
line-height: 1.5;
text-align: center;
```

## Boxes

```css
box-sizing: border-box;
padding: 16px;                 /* inside the border */
border: 2px solid navy;
border-radius: 8px;
margin: 24px auto;             /* outside; auto centres */
max-width: 400px;
display: inline-block;         /* or block, none */
list-style-type: none;
```

## Flexbox

```css
display: flex;                 /* on the parent */
gap: 12px;
flex-direction: column;
flex-wrap: wrap;
justify-content: space-between;
align-items: center;
flex-grow: 1;                  /* on an item */
```

## Narrow screens first

```css
@media (min-width: 600px) {
  .cards { display: flex; }
}
```
