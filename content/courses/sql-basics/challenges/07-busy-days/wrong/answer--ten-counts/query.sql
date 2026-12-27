SELECT day, SUM(guests) AS total FROM bookings GROUP BY day HAVING SUM(guests) >= 10 ORDER BY total DESC;
