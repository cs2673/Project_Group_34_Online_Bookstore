const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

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
    values.push(genre.toLowerCase());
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
  return { whereSQL, values, nextIndex: idx };
}

//get suggestions
router.get('/suggestions', async (req, res) => {
  const q = (req.query.q || '').trim();
  let field = (req.query.field || 'title').toLowerCase();

  if (!q) return res.json([]);

  if (!['title', 'author', 'genre'].includes(field)) {
    field = 'title';
  }

  const column =
    field === 'author' ? 'author' : field === 'genre' ? 'genre' : 'title';

  try {
    const { rows } = await db.query(
      `
      SELECT DISTINCT ${column} AS value
      FROM books
      WHERE LOWER(${column}) LIKE LOWER($1)
      ORDER BY ${column}
      LIMIT 10;
      `,
      [`%${q}%`]
    );

    //include type so UI can label it if desired
    const data = rows.map((r) => ({ value: r.value, type: field }));
    res.json(data);
  } catch (err) {
    console.error('Error fetching suggestions', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


//list with basic info + rating
router.get('/', async (req, res) => {
  try {
    const minRating = req.query.minRating
      ? parseFloat(req.query.minRating)
      : null;

    const { whereSQL, values, nextIndex } = buildBookFilterQuery(req.query);

    let havingClause = '';
    let finalValues = [...values];

    if (!Number.isNaN(minRating) && minRating !== null) {
      havingClause = `HAVING COALESCE(AVG(r.rating), 0) >= $${nextIndex}`;
      finalValues.push(minRating);
    }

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
      ${havingClause}
      ORDER BY b.title ASC;
    `;

    const { rows } = await db.query(sql, finalValues);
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
    return res.status(400).json({ error: 'Invalid book id' });
  }

  try {
    const { rows } = await db.query(
      `
      SELECT
        b.id,
        b.title,
        b.author,
        b.genre,
        b.publication_year,
        b.description,
        b.cover_image_url,
        COALESCE(AVG(r.rating), 0)::numeric(10, 2) AS avg_rating,
        COUNT(r.id) AS review_count,
        COALESCE(
          json_agg(
            json_build_object(
              'id', r.id,
              'rating', r.rating,
              'comment', r.comment,
              'reviewer_name', r.reviewer_name,
              'created_at', r.created_at,
              'user_id', r.user_id
            )
            ORDER BY r.created_at DESC
          ) FILTER (WHERE r.id IS NOT NULL),
          '[]'
        ) AS reviews
      FROM books b
      LEFT JOIN reviews r ON r.book_id = b.id
      WHERE b.id = $1
      GROUP BY b.id;
      `,
      [bookId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching book details', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

//add review and return updated book
router.post('/:id/reviews', requireAuth, async (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  if (Number.isNaN(bookId)) {
    return res.status(400).json({ error: 'Invalid book id' });
  }

  const { rating, comment } = req.body;
  const userId = req.userId;

  if (!rating) {
    return res.status(400).json({ error: 'Rating is required' });
  }

  try {
    //get the user's display_name for reviewer_name
    const userResult = await db.query(
      `SELECT display_name FROM users WHERE id = $1`,
      [userId]
    );
    const displayName =
      userResult.rows[0]?.display_name || 'Anonymous';

    const insertResult = await db.query(
      `
      INSERT INTO reviews (book_id, user_id, rating, comment, reviewer_name)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, book_id, user_id, rating, comment, reviewer_name, created_at;
      `,
      [bookId, userId, rating, comment || '', displayName]
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error('Error creating review', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;