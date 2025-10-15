const express = require("express");
const router = express.Router();
const db = require("../lib/db");
const jwt = require("jsonwebtoken");
const { Parser } = require("json2csv"); // for CSV export

const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "password";
const SECRET_KEY = process.env.ADMIN_SECRET || "supersecret";

// 🧩 Admin Login
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "12h" });
    return res.json({ success: true, token });
  }
  return res.status(401).json({ error: "Invalid credentials" });
});

// 🛡️ Middleware to verify token
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  try {
    jwt.verify(token, SECRET_KEY);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// 📊 Total count (public)
router.get("/count", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM registrations");
    res.json({ total: rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// 📋 Full list (secured)
router.get("/list", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM registrations ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// 📥 Download all registrations as CSV (secured)
router.get("/download", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT reg_no, fullname, passport, email, phone, ticket_type, amount, payment_method, payment_status, created_at FROM registrations ORDER BY created_at DESC"
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "No registrations found" });

    const parser = new Parser();
    const csv = parser.parse(rows);

    res.header("Content-Type", "text/csv");
    res.attachment("registrations.csv");
    res.send(csv);
  } catch (err) {
    console.error("CSV export error:", err);
    res.status(500).json({ error: "Failed to export CSV" });
  }
});

module.exports = router;
