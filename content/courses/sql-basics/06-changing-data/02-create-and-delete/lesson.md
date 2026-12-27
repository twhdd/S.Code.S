---
slug: create-and-delete
title: Make tables and delete rows
minutes: 10
---
`CREATE TABLE` makes a new, empty table. Give each column a name and a type, such as `TEXT` for text and
`INTEGER` for whole numbers.

```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  label TEXT
);
```

`DELETE` removes whole rows, the ones `WHERE` picks. Without `WHERE` it removes every row.

```sql
DELETE FROM tags
WHERE label = 'old';
```

## Your task

The table `loans` has `id`, `tool` and `returned` (`1` for yes, `0` for no). Write these statements in order:

1. use `DELETE` to remove the loans that have been returned,
2. use `CREATE TABLE` to make a table `notes` with `id INTEGER PRIMARY KEY` and `body TEXT`,
3. add one note with the body `'Check the ladder'`,
4. show the **tool** of every loan that is left,
5. show the **id** and **body** of every note.

Write no other `SELECT`, because the first result and the second are each checked.
