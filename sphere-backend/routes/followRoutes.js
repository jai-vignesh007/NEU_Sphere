const express = require("express");
const router = express.Router();
const Follow = require("../models/Follow");

// GET /api/follow?followerId=<id>
// Returns all follow relationships for the given follower
router.get("/", async (req, res) => {
  try {
    const { followerId } = req.query;
    if (!followerId) {
      return res.status(400).json({ message: "followerId query parameter is required" });
    }
    const follows = await Follow.find({ followerId });
    res.status(200).json(follows);
  } catch (error) {
    console.error("Error fetching follow relationships:", error);
    res.status(500).json({ message: "Error fetching follow relationships" });
  }
});

// POST /api/follow - Create a follow relationship
router.post("/", async (req, res) => {
  try {
    const { followerId, followedId } = req.body;
    if (!followerId || !followedId) {
      return res.status(400).json({ message: "Invalid follow data." });
    }

    // Check if the follow relationship already exists
    const existingFollow = await Follow.findOne({ followerId, followedId });
    if (existingFollow) {
      return res.status(400).json({ message: "You are already following this user." });
    }

    const follow = new Follow({ followerId, followedId });
    await follow.save();
    res.status(200).json({ message: "Follow successful", follow });
  } catch (error) {
    console.error("Error following user:", error);
    // If a duplicate key error occurs (which is error code 11000 in MongoDB), handle it gracefully.
    if (error.code === 11000) {
      return res.status(400).json({ message: "You are already following this user." });
    }
    res.status(500).json({ message: "Server error while following user." });
  }
});

module.exports = router;
