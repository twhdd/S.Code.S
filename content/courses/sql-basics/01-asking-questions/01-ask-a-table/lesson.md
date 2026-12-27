---
slug: ask-a-table
title: Ask a table a question
minutes: 7
---
A database keeps information in **tables**. A table has named **columns**, and each thing it stores is one
**row**. You ask for information with a **query**, written in a language called SQL.

```sql
SELECT name, legs
FROM pets;
```

`SELECT` names the columns you want, separated by commas, and `FROM` names the table. The columns come back
in the order you name them. A query ends with a semicolon.

`SELECT *` asks for every column:

```sql
SELECT * FROM pets;
```

SQL does not mind capitals in words such as `SELECT`. Writing them in capitals makes a query easier to read.
Text after `--` on a line is a comment, and SQL skips it.

Press **Show tables** to see the tables a lesson gives you, and **Run** to see what your query returns.

## Your task

The table `books` has the columns `title`, `author` and `pages`. Show the **title** and then the **pages** of
every book: two columns, in that order. The starter query shows every column.
