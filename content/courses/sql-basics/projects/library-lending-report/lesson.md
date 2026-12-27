---
slug: library-lending-report
title: Library lending report
minutes: 75
kind: final
---
A library has three tables:

- `members`: `id`, `name`
- `books`: `id`, `title`, `author`
- `loans`: `id`, `book_id`, `member_id`, `out_day`, `back_day`

A loan that has no `back_day` is a book that is still out. Dates are text written year first, so sorting them
as text puts them in date order.

One idea is new. A query can join more than two tables, one `JOIN` at a time:

```sql
SELECT pets.name, owners.name, towns.name
FROM pets
JOIN owners ON owners.id = pets.owner_id
JOIN towns ON towns.id = owners.town_id;
```

## Your task

Write the report as **four `SELECT` queries, in this order**, each ending with a semicolon. Write no other
`SELECT`, because the results are checked one by one. Column names are up to you.

1. **Out now.** The book `title` and the member `name` for each book still out, the earliest `out_day` first.
2. **Borrowers.** Every member's `name` and number of loans, including members with none. Most loans first;
   equal numbers go in A to Z order of name.
3. **Never borrowed.** The `title` of each book that has no loan at all, A to Z.
4. **Popular authors.** Each `author` whose books have at least 2 loans in total, with that number. Most loans
   first; equal numbers go in A to Z order of author.
