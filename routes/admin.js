const express = require("express");
const router = express.Router();
const db = require("../lib/db");

// Simple token middleware
function checkAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (token === process.env.ADMIN_TOKEN) return next();
  res.status(401).json({ error: "Unauthorized" });
}

// GET total count
router.get("/count", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM registrations");
    res.json({ total: rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// GET last 100 registrations (admin only)
router.get("/list", checkAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, reg_no, fullname, email, phone, passport, ticket_type, amount, payment_method, payment_status, created_at FROM registrations ORDER BY created_at DESC LIMIT 100"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// GET public stats (count + totalAmount)
router.get("/stats", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total, SUM(amount) AS totalAmount FROM registrations"
    );
    res.json({ count: rows[0].total, totalAmount: rows[0].totalAmount || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
