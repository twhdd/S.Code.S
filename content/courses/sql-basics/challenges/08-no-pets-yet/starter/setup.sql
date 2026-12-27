CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, person_id INTEGER);
INSERT INTO people VALUES (1, 'Uma'), (2, 'Vic'), (3, 'Wen'), (4, 'Xia');
INSERT INTO pets VALUES (1, 'Biscuit', 1), (2, 'Comet', 3), (3, 'Dumpling', 3);
