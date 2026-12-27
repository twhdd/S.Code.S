INSERT INTO plants (name, waterings) VALUES ('Basil', 0);
DELETE FROM plants WHERE name = 'Fern';
INSERT INTO plants (name, waterings) VALUES ('Fern', 3);
SELECT name, waterings FROM plants ORDER BY name;
