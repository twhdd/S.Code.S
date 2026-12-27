---
slug: keep-unmatched-rows
title: Keep rows with no match
minutes: 10
---
`JOIN` leaves out a row that has nothing to pair with. `LEFT JOIN` keeps every row of the table named first,
the left one, and fills the missing side with `NULL`.

```sql
SELECT owners.name, COUNT(pets.id)
FROM owners
LEFT JOIN pets ON pets.owner_id = owners.id
GROUP BY owners.id;
```

Grouping by the id keeps two owners with the same name apart. Each id has one name, so it is safe to select
the name too.

The empty side also lets you find the rows with no match. This shows the owners who have no pet:

```sql
SELECT owners.name
FROM owners
LEFT JOIN pets ON pets.owner_id = owners.id
WHERE pets.id IS NULL;
```

`COUNT(pets.id)` skips `NULL`, so an owner with no pets gets `0`. `COUNT(*)` would count the empty row as 1.

## Your task

The table `authors` has `id` and `name`. The table `books` has `id`, `title` and `author_id`. Show **every**
author's **name** and how many books they have, including authors with none. Use `LEFT JOIN`.
