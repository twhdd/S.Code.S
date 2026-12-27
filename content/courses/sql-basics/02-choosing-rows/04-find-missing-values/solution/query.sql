SELECT title
FROM chores
WHERE done_on IS NULL AND owner IS NOT NULL;
