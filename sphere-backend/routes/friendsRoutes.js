// routes/friendsRoutes.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// GET /api/friends - Return all users (excluding sensitive fields)
router.get("/friends", async (req, res) => {
  try {
    // Retrieve all users – omit sensitive information such as password
    const users = await User.find({}, { password: 0 });
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching friends:", error);
    res.status(500).json({ message: "Error fetching friends" });
  }
});

module.exports = router;
