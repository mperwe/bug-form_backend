require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const registerRouter = require("./routes/register");
const adminRouter = require("./routes/admin");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Make uploads public
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/public", express.static(path.join(__dirname, "public"))); // e.g. signature

// Routes
app.use("/api/register", registerRouter);
app.use("/api/admin", adminRouter);

// Health check
app.get("/", (req, res) => res.send("Buganda Backend Running..."));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
