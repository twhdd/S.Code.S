DELETE FROM loans WHERE returned = 1;
CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT);
INSERT INTO notes (body) VALUES ('Check the ladder');
SELECT tool FROM loans;
SELECT id, body FROM notes;
