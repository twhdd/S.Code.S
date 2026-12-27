SELECT name
FROM drinks
WHERE type IN ('tea', 'coffee')
  AND price BETWEEN 5 AND 10
  AND name LIKE '%mint%';
