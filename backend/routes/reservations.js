// 3-ISHTIROKCHI: BACKEND - kitobni band qilish va qaytarish
const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/reservations - kitobni band qilish (14 kunga)
router.post('/', auth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const active = await client.query(
      'SELECT COUNT(*)::int AS n FROM reservations WHERE user_id = $1 AND returned_at IS NULL',
      [req.userId]
    );
    if (active.rows[0].n >= 3) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: "Bir vaqtda ko'pi bilan 3 ta kitob olish mumkin" });
    }

    const upd = await client.query(
      'UPDATE books SET is_available = FALSE WHERE id = $1 AND is_available = TRUE RETURNING id',
      [req.body.book_id]
    );
    if (upd.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Bu kitobni boshqa kishi olib bo\'lgan' });
    }

    const ins = await client.query(
      `INSERT INTO reservations (user_id, book_id, due_date)
       VALUES ($1, $2, CURRENT_DATE + 14)
       RETURNING to_char(due_date, 'DD.MM.YYYY') AS due_date`,
      [req.userId, req.body.book_id]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Kitob band qilindi', due_date: ins.rows[0].due_date });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  } finally {
    client.release();
  }
});

// GET /api/reservations/my - mening kitoblarim
router.get('/my', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.id, b.title, b.author, b.shelf,
         to_char(r.reserved_at, 'DD.MM.YYYY') AS reserved_at,
         to_char(r.due_date, 'DD.MM.YYYY') AS due_date,
         (r.returned_at IS NOT NULL) AS returned,
         (r.returned_at IS NULL AND r.due_date < CURRENT_DATE) AS overdue
       FROM reservations r JOIN books b ON b.id = r.book_id
       WHERE r.user_id = $1
       ORDER BY r.reserved_at DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

// POST /api/reservations/:id/return - kitobni qaytarish
router.post('/:id/return', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE reservations SET returned_at = NOW()
       WHERE id = $1 AND user_id = $2 AND returned_at IS NULL
       RETURNING book_id`,
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Band qilingan kitob topilmadi' });
    }
    await pool.query('UPDATE books SET is_available = TRUE WHERE id = $1', [result.rows[0].book_id]);
    res.json({ message: 'Kitob qaytarildi' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server xatosi' });
  }
});

module.exports = router;
