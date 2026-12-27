-- 1. Drinks
SELECT item, quantity FROM sales WHERE category = 'drink' ORDER BY quantity DESC;

-- 2. Takings
SELECT SUM(quantity * price) FROM sales;

-- 3. Categories
SELECT category, SUM(quantity), SUM(quantity * price) AS money FROM sales GROUP BY category ORDER BY money DESC;

-- 4. Good sellers
SELECT item, SUM(quantity) AS sold FROM sales GROUP BY item HAVING SUM(quantity) >= 5 ORDER BY sold DESC, item;
