---
slug: join-two-tables
title: Join two tables
minutes: 10
---
Related facts often sit in separate tables. Each row has a number of its own, called its **id**, and another
table stores that number to point at it.

```sql
SELECT pets.name, owners.name
FROM pets
JOIN owners ON pets.owner_id = owners.id;
```

`JOIN` puts rows from the two tables side by side, and `ON` says which rows belong together. When both tables
have a column of the same name, write the table name and a dot before it.

## Your task

The table `dishes` has `id`, `name` and `chef_id`. The table `chefs` has `id` and `name`. Show each dish's
**name** and then the **name of its chef**. Use `JOIN`.
