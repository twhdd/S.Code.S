SELECT shop, SUM(units)
FROM sales
GROUP BY shop;
