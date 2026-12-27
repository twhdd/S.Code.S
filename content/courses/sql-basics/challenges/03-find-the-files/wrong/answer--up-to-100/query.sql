SELECT name FROM files WHERE (name LIKE '%.txt' OR name LIKE '%.md') AND size_kb <= 100;
