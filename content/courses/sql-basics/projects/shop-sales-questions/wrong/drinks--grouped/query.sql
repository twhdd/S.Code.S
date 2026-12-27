SELECT item, SUM(quantity) FROM sales WHERE category = 'drink' GROUP BY item ORDER BY 2 DESC;
SELECT SUM(quantity * price) FROM sales;
SELECT category, SUM(quantity), SUM(quantity * price) AS money FROM sales GROUP BY category ORDER BY money DESC;
SELECT item, SUM(quantity) AS sold FROM sales GROUP BY item HAVING SUM(quantity) >= 5 ORDER BY sold DESC, item;
