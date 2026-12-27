SELECT COUNT(*), COUNT(coupon), SUM(amount), ROUND(AVG(amount), 1)
FROM orders;
