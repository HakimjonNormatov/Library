// 3-ISHTIROKCHI: BACKEND - sharh va baholar
const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews/latest - oxirgi sharhlar (bosh sahifa uchun)
router.get('/latest', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.rating, r.comment, u.full_name,
         CASE WHEN r.book_type = 'physical' THEN b.title ELSE o.title END AS book_title
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN books b ON r.book_type = 'physical' AND b.id = r.book_id
       LEFT JOIN online_books o ON r.book_type = 'online' AND o.id = r.book_id
       WHERE r.comment <> ''
       ORDER BY r.created_at DESC
       LIMIT 8`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// GET /api/reviews/:type/:id - bitta kitobning sharhlari
router.get('/:type/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.rating, r.comment, to_char(r.created_at, 'DD.MM.YYYY') AS date, u.full_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.book_type = $1 AND r.book_id = $2
       ORDER BY r.created_at DESC`,
      [req.params.type, req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// POST /api/reviews - sharh qoldirish (bir kishi bir kitobga bitta sharh, qayta yozsa yangilanadi)
router.post('/', auth, async (req, res) => {
  try {
    const { book_type, book_id, rating, comment } = req.body;

    if (!['physical', 'online'].includes(book_type)) {
      return res.status(400).json({ message: "Kitob turi noto'g'ri" });
    }
    if (!(rating >= 1 && rating <= 5)) {
      return res.status(400).json({ message: "Baho 1 dan 5 gacha bo'lishi kerak" });
    }

    const table = book_type === 'physical' ? 'books' : 'online_books';
    const exists = await pool.query('SELECT id FROM ' + table + ' WHERE id = $1', [book_id]);
    if (exists.rows.length === 0) {
      return res.status(404).json({ message: 'Kitob topilmadi' });
    }

    await pool.query(
      `INSERT INTO reviews (user_id, book_type, book_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, book_type, book_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = NOW()`,
      [req.userId, book_type, book_id, rating, (comment || '').slice(0, 500)]
    );
    res.status(201).json({ message: 'Sharh saqlandi' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;
