// 3-ISHTIROKCHI: BACKEND - kitoblar va kategoriyalar
const express = require('express');
const pool = require('../db');

const router = express.Router();

function orderBy(sort) {
  return sort === 'rating' ? 'rating DESC, review_count DESC, title' : 'title';
}

// GET /api/books?search=&category=&sort=title|rating
// Faqat hozir olish mumkin bo'lgan kitoblar
router.get('/books', async (req, res) => {
  try {
    const search = '%' + (req.query.search || '') + '%';
    const category = req.query.category || '';

    const result = await pool.query(
      `SELECT b.id, b.title, b.author, b.category, b.shelf, b.description,
         COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews
                   WHERE book_type = 'physical' AND book_id = b.id), 0)::float AS rating,
         (SELECT COUNT(*) FROM reviews
          WHERE book_type = 'physical' AND book_id = b.id)::int AS review_count
       FROM books b
       WHERE b.is_available = TRUE
         AND (b.title ILIKE $1 OR b.author ILIKE $1)
         AND ($2::text = '' OR b.category = $2::text)
       ORDER BY ${orderBy(req.query.sort)}`,
      [search, category]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// GET /api/online-books?type=free|paid|all&search=&category=&sort=
router.get('/online-books', async (req, res) => {
  try {
    const search = '%' + (req.query.search || '') + '%';
    const category = req.query.category || '';

    let typeSql = '';
    if (req.query.type === 'free') typeSql = ' AND o.is_free = TRUE';
    if (req.query.type === 'paid') typeSql = ' AND o.is_free = FALSE';

    const result = await pool.query(
      `SELECT o.id, o.title, o.author, o.category, o.description, o.is_free, o.url,
         o.price::float AS price,
         COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews
                   WHERE book_type = 'online' AND book_id = o.id), 0)::float AS rating,
         (SELECT COUNT(*) FROM reviews
          WHERE book_type = 'online' AND book_id = o.id)::int AS review_count
       FROM online_books o
       WHERE (o.title ILIKE $1 OR o.author ILIKE $1)
         AND ($2::text = '' OR o.category = $2::text)
         ${typeSql}
       ORDER BY ${orderBy(req.query.sort)}`,
      [search, category]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// GET /api/categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT category FROM books WHERE category IS NOT NULL
       UNION
       SELECT category FROM online_books WHERE category IS NOT NULL
       ORDER BY category`
    );
    res.json(result.rows.map((r) => r.category));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;
