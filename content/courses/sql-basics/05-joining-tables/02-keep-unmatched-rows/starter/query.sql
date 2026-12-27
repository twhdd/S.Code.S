SELECT authors.name, COUNT(*)
FROM authors
JOIN books ON books.author_id = authors.id
GROUP BY authors.id;
