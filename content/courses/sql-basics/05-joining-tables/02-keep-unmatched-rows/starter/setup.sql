CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author_id INTEGER);
INSERT INTO authors VALUES (1, 'Ines'), (2, 'Joel'), (3, 'Kaya');
INSERT INTO books VALUES (1, 'Dry Rivers', 1), (2, 'Ferry', 1), (3, 'Orchard', 3);
