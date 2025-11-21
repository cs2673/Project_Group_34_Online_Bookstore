const express = require('express');
const router = express.Router();
const db = require('../db');

//build dynamic filters from query params
function buildBookFilterQuery(query) {
  const { title, author, genre, year, yearMin, yearMax } = query;
  const whereClauses = [];
  const values = [];
  let idx = 1;

  if (title) {
    whereClauses.push(`LOWER(b.title) LIKE LOWER($${idx++})`);
    values.push(`%${title}%`);
  }
  if (author) {
    whereClauses.push(`LOWER(b.author) LIKE LOWER($${idx++})`);
    values.push(`%${author}%`);
  }
  if (genre) {
    whereClauses.push(`LOWER(b.genre) = LOWER($${idx++})`);
    values.push(genre);
  }
  if (year) {
    whereClauses.push(`b.publication_year = $${idx++}`);
    values.push(parseInt(year, 10));
  }
  if (yearMin) {
    whereClauses.push(`b.publication_year >= $${idx++}`);
    values.push(parseInt(yearMin, 10));
  }
  if (yearMax) {
    whereClauses.push(`b.publication_year <= $${idx++}`);
    values.push(parseInt(yearMax, 10));
  }

  const whereSQL = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';
  return { whereSQL, values };
}

//list with basic info + rating
router.get('/', async (req, res) => {
  try {
    const { whereSQL, values } = buildBookFilterQuery(req.query);

    const sql = `
      SELECT
        b.id,
        b.title,
        b.author,
        b.genre,
        b.publication_year,
        b.cover_image_url,
        COALESCE(AVG(r.rating), 0)::numeric(10,2) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM books b
      LEFT JOIN reviews r ON r.book_id = b.id
      ${whereSQL}
      GROUP BY b.id
      ORDER BY b.title ASC;
    `;
    const { rows } = await db.query(sql, values);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching books', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

//details + reviews + rating
router.get('/:id', async (req, res) => {
  const bookId = parseInt(req.params.id, 10);

  if (Number.isNaN(bookId)) {
    return res.status(400).json({ error: 'Invalid book ID' });
  }

  try {
    const bookQuery = `
      SELECT
        b.*,
        COALESCE(AVG(r.rating), 0)::numeric(10,2) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM books b
      LEFT JOIN reviews r ON r.book_id = b.id
      WHERE b.id = $1
      GROUP BY b.id;
    `;
    const bookResult = await db.query(bookQuery, [bookId]);

    if (bookResult.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const reviewsQuery = `
      SELECT id, reviewer_name, rating, comment, created_at
      FROM reviews
      WHERE book_id = $1
      ORDER BY created_at DESC;
    `;
    const reviewsResult = await db.query(reviewsQuery, [bookId]);

    const book = bookResult.rows[0];
    book.reviews = reviewsResult.rows;

    res.json(book);
  } catch (err) {
    console.error('Error fetching book details', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

//add review and return updated book
router.post('/:id/reviews', async (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  const { reviewer_name, rating, comment } = req.body;

  if (Number.isNaN(bookId)) {
    return res.status(400).json({ error: 'Invalid book ID' });
  }

  if (!reviewer_name || !rating) {
    return res.status(400).json({ error: 'reviewer_name and rating are required' });
  }

  const numericRating = parseInt(rating, 10);
  if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'rating must be an integer between 1 and 5' });
  }

  try {
    await db.query(
      `
      INSERT INTO reviews (book_id, reviewer_name, rating, comment)
      VALUES ($1, $2, $3, $4)
      `,
      [bookId, reviewer_name, numericRating, comment || null]
    );

    const bookQuery = `
      SELECT
        b.*,
        COALESCE(AVG(r.rating), 0)::numeric(10,2) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM books b
      LEFT JOIN reviews r ON r.book_id = b.id
      WHERE b.id = $1
      GROUP BY b.id;
    `;
    const bookResult = await db.query(bookQuery, [bookId]);

    const reviewsQuery = `
      SELECT id, reviewer_name, rating, comment, created_at
      FROM reviews
      WHERE book_id = $1
      ORDER BY created_at DESC;
    `;
    const reviewsResult = await db.query(reviewsQuery, [bookId]);

    const book = bookResult.rows[0];
    book.reviews = reviewsResult.rows;

    res.status(201).json(book);
  } catch (err) {
    console.error('Error adding review', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;