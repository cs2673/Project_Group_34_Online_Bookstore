const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:id', async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }

  try {
    const userResult = await db.query(
      `SELECT id, display_name, email, created_at
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const reviewsResult = await db.query(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        r.book_id,
        b.title AS book_title
      FROM reviews r
      JOIN books b ON b.id = r.book_id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC;
      `,
      [userId]
    );

    res.json({
      user: userResult.rows[0],
      reviews: reviewsResult.rows,
    });
  } catch (err) {
    console.error('Error fetching user profile', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
