---
slug: put-boxes-in-a-row
title: Put boxes in a row
minutes: 7
---
**Flexbox** lays out the children of one box in a row. You set it on the parent, not on the children:

```css
.toolbar {
  display: flex;
  gap: 8px;
}
```

```html
<div class="toolbar">
  <button type="button">Cut</button>
  <button type="button">Paste</button>
</div>
```

The parent is called the **flex container**, and its direct children are the **flex items**. `gap` puts space
between the items, and none around the outside.

## Your task

The three packets are stacked. Lay them out in a row by making their parent, `.shelf`, a flex container, with
a gap of `16px`.
