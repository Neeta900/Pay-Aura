// routes/wallet.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// Top-up
router.post('/topup', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;
    if (!amount || isNaN(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

    await pool.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId]);
    await pool.query('INSERT INTO transactions (type, amount, from_user, to_user, status) VALUES (?, ?, ?, ?, ?)', ['topup', amount, null, userId, 'success']);

    const [rows] = await pool.query('SELECT id, name, email, phone, balance FROM users WHERE id = ?', [userId]);
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Send points
router.post('/send', auth, async (req, res) => {
  try {
    const fromId = req.user.id;
    const { to, amount, note } = req.body;
    if (!to || !amount || isNaN(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid payload' });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [srows] = await conn.query('SELECT balance FROM users WHERE id = ? FOR UPDATE', [fromId]);
      if (!srows.length) throw new Error('Sender not found');
      if (Number(srows[0].balance) < Number(amount)) { await conn.rollback(); return res.status(400).json({ error: 'Insufficient balance' }); }

      const [recRows] = await conn.query('SELECT id FROM users WHERE email = ? OR phone = ? LIMIT 1', [to, to]);
      const recipient = recRows.length ? recRows[0] : null;

      await conn.query('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, fromId]);

      let status = 'pending';
      let toUserId = null;
      if (recipient) {
        toUserId = recipient.id;
        await conn.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, toUserId]);
        status = 'success';
      }

      const [tx] = await conn.query('INSERT INTO transactions (type, amount, from_user, to_user, note, status) VALUES (?, ?, ?, ?, ?, ?)', ['send', amount, fromId, toUserId, note || null, status]);

      await conn.commit();
      res.json({ txId: tx.insertId, status });
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
