// 3-ISHTIROKCHI: BACKEND - bosh sahifadagi umumiy statistika
const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/stats
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM users)::int AS users,
         (SELECT COUNT(*) FROM books WHERE is_available = TRUE)::int AS available_books,
         (SELECT COUNT(*) FROM online_books)::int AS online_books,
         (SELECT COUNT(*) FROM reviews)::int AS reviews,
         COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews), 0)::float AS avg_rating`
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;
