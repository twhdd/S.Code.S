SELECT people.name FROM people LEFT JOIN pets ON pets.person_id = people.id WHERE pets.id IS NULL;
