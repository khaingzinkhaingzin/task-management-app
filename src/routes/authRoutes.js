const express = require("express");
const AuthController = require("../controllers/AuthController");
const {
  validate,
  registerValidator,
  loginValidator,
} = require("../validators/schema");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// Public routes
router.post("/register", validate(registerValidator), AuthController.register);
router.post("/login", validate(loginValidator), AuthController.login);

// Protected routes
router.get("/profile", verifyToken, AuthController.getProfile);
router.put("/profile", verifyToken, AuthController.updateProfile);

module.exports = router;
