// routes/auth.js
const express = require('express');
const router = express.Router();
const pool = require('../db'); // requires db.js (you already created)
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Simple signup (uses DB)
router.post('/signup', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!password || (!email && !phone)) return res.status(400).json({ error: 'Missing fields' });

    const [exists] = await pool.query('SELECT id FROM users WHERE email = ? OR phone = ? LIMIT 1', [email, phone]);
    if (exists.length) return res.status(409).json({ error: 'User already exists' });

    const hash = await bcrypt.hash(password, 10);
    const [ins] = await pool.query('INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)', [name || null, email || null, phone || null, hash]);
    const userId = ins.insertId;
    const [rows] = await pool.query('SELECT id, name, email, phone, balance FROM users WHERE id = ?', [userId]);
    const user = rows[0];

    const token = jwt.sign({ id: user.id, email: user.email, phone: user.phone }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Simple login
router.post('/login', async (req, res) => {
  try {
    const { id, password } = req.body; // id = email or phone
    if (!id || !password) return res.status(400).json({ error: 'Missing fields' });

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? OR phone = ? LIMIT 1', [id, id]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, phone: user.phone }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
    delete user.password_hash;
    res.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, balance: user.balance }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
