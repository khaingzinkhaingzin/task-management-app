const express = require("express");
const authRoutes = require("./authRoutes");
const taskRoutes = require("./taskRoutes");

const router = express.Router();

// API routes
router.use("/api/auth", authRoutes);
router.use("/api/tasks", taskRoutes);

module.exports = router;
