const express = require("express");
const router = express.Router();
const db = require("../lib/db");
const crypto = require("crypto");
const path = require("path");
const { generateCertificate } = require("../lib/pdf");

function makeRegNo() {
  return "BG" + Date.now().toString(36).toUpperCase();
}

router.post("/", async (req, res) => {
  const { fullname, email, phone, ticket_type, amount, payment_method, passport } = req.body;
  if (!fullname || !email || !passport) {
    return res.status(400).json({ error: "Name, email, and passport are required" });
  }

  const reg_no = makeRegNo();
  const security_token = crypto.randomBytes(16).toString("hex");

  try {
    const [result] = await db.query(
      `INSERT INTO registrations 
       (reg_no, fullname, email, phone, ticket_type, amount, payment_method, payment_status, passport, security_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reg_no, fullname, email, phone, ticket_type, amount || 0, payment_method || "manual", "pending", passport, security_token]
    );

    const reg = {
      id: result.insertId,
      reg_no,
      fullname,
      email,
      phone,
      ticket_type,
      amount,
      payment_method,
      passport,
      security_token,
      created_at: new Date(),
    };

    const outPath = path.join(__dirname, "..", "uploads", `${reg_no}.pdf`);
    const signaturePath = path.join(__dirname, "..", "public", "signature.png");

    await generateCertificate(reg, outPath, signaturePath);

    res.json({ success: true, reg_no, file: `/uploads/${reg_no}.pdf` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
