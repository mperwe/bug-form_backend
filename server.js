const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");
require("dotenv").config();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploads and public folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/public", express.static(path.join(__dirname, "public")));

// Routes
const registerRouter = require("./routes/register");
const adminRouter = require("./routes/admin");

app.use("/api/register", registerRouter);
app.use("/api/admin", adminRouter);

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
