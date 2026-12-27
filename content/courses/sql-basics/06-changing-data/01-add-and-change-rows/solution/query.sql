INSERT INTO plants (name, waterings) VALUES ('Basil', 0);
UPDATE plants SET waterings = waterings + 1 WHERE name = 'Fern';
SELECT name, waterings FROM plants ORDER BY name;
