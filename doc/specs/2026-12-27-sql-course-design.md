# Design: the SQL basics course (M8)

Date: 2026-12-27. Status: built under the owner's autonomous brief; choices below are not yet confirmed.

## What

16 lessons in six chapters, two projects, eight challenges and a cheat sheet, in
`content/courses/sql-basics/`. It uses the SQL that runs in the browser (SQLite).

| Chapter | Lessons |
|---|---|
| Asking questions | choose columns; calculate and name with `AS`; `DISTINCT` |
| Choosing rows | `WHERE`; `AND`, `OR`, `NOT`; `IN`, `BETWEEN`, `LIKE`; `NULL` |
| Putting rows in order | `ORDER BY`; `LIMIT` |
| Summaries | `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `ROUND`; `GROUP BY`; `HAVING` |
| Joining tables | `JOIN`; `LEFT JOIN` |
| Changing data | `INSERT` and `UPDATE`; `CREATE TABLE` and `DELETE` |

Projects: **Shop sales questions** (checkpoint: filtering, sorting, totals and groups) and
**Library lending report** (final: joins). Challenges and projects use only SQL the lessons teach.

## Choices

- **Checking several questions in one file.** A `query` check compares the last result. It now takes an
  optional `result` (counted from 1), so a project can grade each query. The task says how many queries to
  write, and in which order.
- **Column names are not checked**, only values and their order, so aliases are the learner's choice.
  Row order is checked only when the task asks for one, and ordered data has no ties.
- **Typed-out answers** are blocked with a source check: most lessons require a column name or the
  clause being taught. The checker's parser, not SQLite, reads source, so checks name only forms it accepts.
- **Each lesson's data** is made so that the likely mistake gives a different answer.
- **Data changes** are only visible through a `SELECT`, so those tasks end with one. "Show tables" shows
  the starting data.

## Left out

Views, indexes, transactions, subqueries, `UNION`, date functions, foreign key rules.
