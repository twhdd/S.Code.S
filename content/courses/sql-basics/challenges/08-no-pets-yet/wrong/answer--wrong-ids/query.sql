SELECT people.name FROM people LEFT JOIN pets ON pets.id = people.id WHERE pets.id IS NULL;
