const express = require('express');
const router = express.Router();
const db = require('../lib/db');

router.get('/count', async (req, res) => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM registrations');
  res.json({ total: rows[0].total });
});

router.get('/list', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM registrations ORDER BY created_at DESC LIMIT 100');
  res.json(rows);
});

module.exports = router;
