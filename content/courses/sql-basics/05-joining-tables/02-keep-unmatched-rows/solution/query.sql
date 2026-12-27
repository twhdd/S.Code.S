SELECT authors.name, COUNT(books.id)
FROM authors
LEFT JOIN books ON books.author_id = authors.id
GROUP BY authors.id;
