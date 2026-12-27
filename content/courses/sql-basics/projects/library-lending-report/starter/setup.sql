CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author TEXT);
CREATE TABLE loans (id INTEGER PRIMARY KEY, book_id INTEGER, member_id INTEGER, out_day TEXT, back_day TEXT);
INSERT INTO members VALUES (1, 'Priya'), (2, 'Omar'), (3, 'Noor'), (4, 'Sven');
INSERT INTO books VALUES
  (1, 'Quiet Harbour', 'Mora'), (2, 'The Glass Orchard', 'Dane'), (3, 'Winter Lines', 'Mora'),
  (4, 'Small Engines', 'Okoro'), (5, 'Paper Boats', 'Dane'), (6, 'Night Ferry', 'Liu'), (7, 'Tin Roof', 'Ferrer');
INSERT INTO loans (book_id, member_id, out_day, back_day) VALUES
  (4, 2, '2026-03-11', NULL),
  (1, 2, '2026-03-01', '2026-03-09'),
  (2, 1, '2026-03-02', NULL),
  (3, 2, '2026-03-04', '2026-03-12'),
  (1, 3, '2026-03-10', NULL),
  (2, 3, '2026-02-01', '2026-02-20'),
  (2, 1, '2026-01-10', '2026-01-20'),
  (4, 1, '2026-01-03', '2026-01-08'),
  (4, 2, '2026-01-12', '2026-01-19'),
  (4, 3, '2026-02-02', '2026-02-09'),
  (7, 2, '2026-02-11', '2026-02-18');
