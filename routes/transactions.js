// routes/transactions.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/me', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT id, type, amount, from_user, to_user, note, status, created_at
       FROM transactions
       WHERE from_user = ? OR to_user = ?
       ORDER BY created_at DESC
       LIMIT 200`, [userId, userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
