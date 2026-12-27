SELECT item, quantity FROM sales WHERE category = 'drink' ORDER BY quantity DESC;
SELECT SUM(quantity * price) FROM sales;
SELECT category, SUM(quantity), SUM(quantity * price) AS money FROM sales GROUP BY category ORDER BY money DESC;
SELECT item, quantity FROM sales WHERE quantity >= 5 ORDER BY quantity DESC, item;
