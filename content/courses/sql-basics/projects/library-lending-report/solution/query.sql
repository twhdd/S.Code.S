-- 1. Out now
SELECT books.title, members.name
FROM loans
JOIN books ON books.id = loans.book_id
JOIN members ON members.id = loans.member_id
WHERE loans.back_day IS NULL
ORDER BY loans.out_day;

-- 2. Borrowers
SELECT members.name, COUNT(loans.id) AS borrowed
FROM members
LEFT JOIN loans ON loans.member_id = members.id
GROUP BY members.id
ORDER BY borrowed DESC, members.name;

-- 3. Never borrowed
SELECT books.title
FROM books
LEFT JOIN loans ON loans.book_id = books.id
WHERE loans.id IS NULL
ORDER BY books.title;

-- 4. Popular authors
SELECT books.author, COUNT(*) AS loans_made
FROM loans
JOIN books ON books.id = loans.book_id
GROUP BY books.author
HAVING COUNT(*) >= 2
ORDER BY loans_made DESC, books.author;
