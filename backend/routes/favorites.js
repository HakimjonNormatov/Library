// 3-ISHTIROKCHI: BACKEND - sevimli kitoblar
const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/favorites
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.book_type, f.book_id,
         COALESCE(b.title, o.title) AS title,
         COALESCE(b.author, o.author) AS author,
         COALESCE(b.category, o.category) AS category,
         o.url, o.is_free
       FROM favorites f
       LEFT JOIN books b ON f.book_type = 'physical' AND b.id = f.book_id
       LEFT JOIN online_books o ON f.book_type = 'online' AND o.id = f.book_id
       WHERE f.user_id = $1
       ORDER BY f.id DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// POST /api/favorites/toggle - qo'shish yoki olib tashlash
router.post('/toggle', auth, async (req, res) => {
  try {
    const { book_type, book_id } = req.body;
    if (!['physical', 'online'].includes(book_type)) {
      return res.status(400).json({ message: "Kitob turi noto'g'ri" });
    }

    const del = await pool.query(
      'DELETE FROM favorites WHERE user_id = $1 AND book_type = $2 AND book_id = $3',
      [req.userId, book_type, book_id]
    );
    if (del.rowCount > 0) {
      return res.json({ favorite: false });
    }

    await pool.query(
      'INSERT INTO favorites (user_id, book_type, book_id) VALUES ($1, $2, $3)',
      [req.userId, book_type, book_id]
    );
    res.json({ favorite: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;
