SELECT name
FROM bikes
WHERE in_stock = 1 AND (kind = 'road' OR kind = 'gravel');
