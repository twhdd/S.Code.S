---
slug: add-and-change-rows
title: Add and change rows
minutes: 10
---
`INSERT` adds a row. Name the columns, then give their values in the same order.

```sql
INSERT INTO pets (name, legs)
VALUES ('Pip', 2);
```

A column declared `INTEGER PRIMARY KEY`, such as an id, gets a number by itself if you leave it out.

`UPDATE` changes rows that are already there. `SET` says what changes, and `WHERE` says in which rows.
Without `WHERE`, every row changes.

```sql
UPDATE pets
SET legs = legs + 1
WHERE name = 'Pip';
```

Each run starts again from the lesson's data, so you cannot break anything. **Show tables** shows the data as
it was before your statements. To see a change, `SELECT` afterwards.

## Your task

The table `plants` has `id`, `name` and `waterings`. Write three statements, in this order:

1. use `INSERT` to add a plant called `'Basil'` with `0` waterings,
2. use `UPDATE` to add 1 to the waterings of `'Fern'` only,
3. show the **name** and **waterings** of every plant, sorted by name from A to Z.
