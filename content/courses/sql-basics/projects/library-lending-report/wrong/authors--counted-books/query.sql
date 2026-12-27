SELECT books.title, members.name
FROM loans
JOIN books ON books.id = loans.book_id
JOIN members ON members.id = loans.member_id
WHERE loans.back_day IS NULL
ORDER BY loans.out_day;
SELECT members.name, COUNT(loans.id) AS borrowed
FROM members
LEFT JOIN loans ON loans.member_id = members.id
GROUP BY members.id
ORDER BY borrowed DESC, members.name;
SELECT books.title
FROM books
LEFT JOIN loans ON loans.book_id = books.id
WHERE loans.id IS NULL
ORDER BY books.title;
SELECT author, COUNT(*) FROM books GROUP BY author HAVING COUNT(*) >= 2 ORDER BY COUNT(*) DESC, author;
