SELECT runner, COUNT(*), SUM(km) FROM runs GROUP BY runner HAVING COUNT(*) >= 3;
