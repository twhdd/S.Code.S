## Choosing columns

```sql
SELECT * FROM books;                 -- every column
SELECT title, pages FROM books;      -- chosen columns, in this order
SELECT price * quantity AS total FROM orders;   -- work out and name
SELECT DISTINCT city FROM visits;    -- each value once
```

## Filtering rows

```sql
WHERE pages > 100          -- =  <>  <  <=  >  >=
WHERE city = 'York'        -- text in single quotes, capitals matter
WHERE a AND (b OR c)       -- brackets say what goes together
WHERE NOT floor = 0
WHERE price BETWEEN 5 AND 10       -- both ends count
WHERE type IN ('tea', 'coffee')
WHERE name LIKE '%mint%'           -- % is any run of characters
```

## Missing values

```sql
WHERE owner IS NULL
WHERE owner IS NOT NULL    -- = NULL never matches
```

## Order and limit

```sql
ORDER BY team, score DESC  -- ASC is the default
LIMIT 3                    -- only the first three rows
```

## Totals and groups

```sql
SELECT COUNT(*), COUNT(coupon), SUM(amount), ROUND(AVG(amount), 1),
       MIN(amount), MAX(amount)
FROM orders;

SELECT shop, SUM(units)
FROM sales
WHERE units > 0            -- chooses rows
GROUP BY shop
HAVING SUM(units) >= 5     -- chooses groups
ORDER BY shop;

SELECT shop, SUM(units) AS total
FROM sales
GROUP BY shop
ORDER BY total DESC;       -- sort by a total
```

## Joins

```sql
SELECT dishes.name, chefs.name
FROM dishes
JOIN chefs ON dishes.chef_id = chefs.id;          -- matching rows only

SELECT authors.name, COUNT(books.id)
FROM authors
LEFT JOIN books ON books.author_id = authors.id   -- every author
GROUP BY authors.id;

SELECT authors.name
FROM authors
LEFT JOIN books ON books.author_id = authors.id
WHERE books.id IS NULL;                           -- no match
```

## Changing data

```sql
CREATE TABLE tags (id INTEGER PRIMARY KEY, label TEXT);
INSERT INTO tags (label) VALUES ('new');
UPDATE tags SET label = 'old' WHERE id = 1;   -- without WHERE, every row
DELETE FROM tags WHERE label = 'old';         -- without WHERE, every row
```
