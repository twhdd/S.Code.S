CREATE TABLE sales (id INTEGER PRIMARY KEY, day TEXT, item TEXT, category TEXT, quantity INTEGER, price INTEGER);
INSERT INTO sales (day, item, category, quantity, price) VALUES
  ('Mon', 'Lemonade', 'drink', 4, 3),
  ('Mon', 'Scone', 'food', 2, 4),
  ('Tue', 'Coffee', 'drink', 7, 2),
  ('Tue', 'Sandwich', 'food', 3, 6),
  ('Wed', 'Lemonade', 'drink', 2, 3),
  ('Wed', 'Postcard', 'gift', 5, 1),
  ('Thu', 'Scone', 'food', 5, 4),
  ('Thu', 'Tote bag', 'gift', 1, 12);
