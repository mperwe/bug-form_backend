const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const crypto = require('crypto');
const { generateCertificate } = require('../lib/pdf');
const path = require('path');

function makeRegNo() {
  return 'BG' + Date.now().toString(36).toUpperCase();
}

router.post('/', async (req, res) => {
  const { fullname, email, phone, ticket_type, payment_method, amount } = req.body;
  if (!fullname || !email) return res.status(400).json({ error: 'Name and email required' });

  const reg_no = makeRegNo();
  const security_token = crypto.randomBytes(16).toString('hex');

  try {
    const [result] = await db.query(
      `INSERT INTO registrations (reg_no, fullname, email, phone, ticket_type, amount, payment_method, payment_status, security_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reg_no, fullname, email, phone, ticket_type, amount || 0, payment_method || 'manual', 'pending', security_token]
    );

    const reg = {
      id: result.insertId,
      reg_no,
      fullname,
      email,
      ticket_type,
      amount,
      security_token,
      created_at: new Date(),
    };

    const outPath = path.join(__dirname, '..', 'uploads', `${reg_no}.pdf`);
    const signaturePath = path.join(__dirname, '..', 'public', 'signature.png');
    await generateCertificate(reg, outPath, signaturePath);

    res.json({ success: true, reg_no, file: `/uploads/${reg_no}.pdf` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
