CREATE TABLE chefs (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE dishes (id INTEGER PRIMARY KEY, name TEXT, chef_id INTEGER);
INSERT INTO chefs VALUES (1, 'Omar'), (2, 'Pia'), (3, 'Quin');
INSERT INTO dishes VALUES (1, 'Dumplings', 2), (2, 'Flatbread', 1), (3, 'Broth', 2), (4, 'Tart', 3);
