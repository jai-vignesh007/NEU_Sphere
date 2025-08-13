// userclubsRoutes.js
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

// ─── ensure this router parses JSON payloads ──────────────────
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

// Define the schema for user clubs
const userClubSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  clubs: [String]  // Array of club IDs the user has joined
}, { timestamps: true });

const UserClub = mongoose.model("UserClub", userClubSchema, "user_club");

// GET: Retrieve joined clubs for a user (using a query parameter)
router.get("/user_clubs", async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ message: "User id is required" });
    const userClubs = await UserClub.findOne({ user_id });
    res.json(userClubs || { user_id, clubs: [] });
  } catch (error) {
    res.status(500).json({ message: "Error fetching joined clubs", error });
  }
});

// POST: Join a club
router.post("/user_clubs/join", async (req, res) => {
  try {
    const { user_id, club_id } = req.body;
    console.log("⏰ [userclubsRoutes] req.body:", req.body);
    if (!user_id || !club_id) {
      return res.status(400).json({ message: "user_id and club_id are required" });
    }
    let userClubs = await UserClub.findOne({ user_id });
    if (!userClubs) {
      userClubs = new UserClub({ user_id, clubs: [] });
    }
    // Add the club id only if it isn't already there
    if (!userClubs.clubs.includes(club_id)) {
      userClubs.clubs.push(club_id);
    }
    await userClubs.save();
    res.json(userClubs);
  } catch (error) {
    res.status(500).json({ message: "Error joining club", error });
  }
});

// POST: Unjoin a club
router.post("/user_clubs/unjoin", async (req, res) => {
  try {
    const { user_id, club_id } = req.body;
    if (!user_id || !club_id) {
      return res.status(400).json({ message: "user_id and club_id are required" });
    }
    let userClubs = await UserClub.findOne({ user_id });
    if (!userClubs) {
      return res.status(404).json({ message: "User not found" });
    }
    // Remove club_id from the clubs array
    userClubs.clubs = userClubs.clubs.filter(id => id !== club_id);
    await userClubs.save();
    res.json(userClubs);
  } catch (error) {
    res.status(500).json({ message: "Error unjoining club", error });
  }
});

module.exports = router;
