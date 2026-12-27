---
slug: build-a-table
title: Build a table
minutes: 9
---
A table is for information that has rows and columns. It is built row by row with `tr`. Inside a row, `th` is
a header cell and `td` is an ordinary cell:

```html
<table>
  <caption>Fruit prices</caption>
  <tr>
    <th scope="col">Fruit</th>
    <th scope="col">Price</th>
  </tr>
  <tr>
    <th scope="row">Plum</th>
    <td>2</td>
  </tr>
</table>
```

`caption` names the table. `scope="col"` says a header is for its column, and `scope="row"` for its row, so a
screen reader can announce "Plum, Price, 2". Do not use tables to lay out a page.

## Your task

Build a table with the caption `Saturday buses`:

| Stop | Time |
|---|---|
| Market | 09:00 |
| Station | 09:20 |

`Stop` and `Time` are column headers. `Market` and `Station` are row headers. The times are ordinary cells.
