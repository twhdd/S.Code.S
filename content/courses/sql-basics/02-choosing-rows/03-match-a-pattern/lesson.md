---
slug: match-a-pattern
title: Ranges, lists and patterns
minutes: 10
---
Three words make some conditions shorter.

- `BETWEEN 3 AND 6` means at least 3 and at most 6. Both ends count.
- `IN ('red', 'blue')` means equal to any value in the list.
- `LIKE` matches a pattern. `%` stands for any run of characters, including none.

```sql
WHERE name LIKE 'sun%'     -- starts with sun
WHERE name LIKE '%flower'  -- ends with flower
WHERE name LIKE '%rose%'   -- has rose anywhere
```

`LIKE` does not mind capital letters in English words, so `'sun%'` also matches `Sunflower`.

## Your task

The table `drinks` has `name`, `type` and `price`. Use `WHERE` to show the **name** of every drink for which
all of this is true:

- its type is `'tea'` or `'coffee'`,
- its price is from 5 to 10, both ends included,
- its name has `mint` in it, with or without a capital.
