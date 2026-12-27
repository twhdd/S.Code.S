SELECT runner, COUNT(*), SUM(km) FROM runs WHERE km >= 2 GROUP BY runner HAVING SUM(km) >= 3;
