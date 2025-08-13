const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const clubSchema = new mongoose.Schema({
  name: String,
  description: String,
  image_url: String,
  category: String,
  contact_email: String,
  admin: String, // Save the user id (or email) of the club’s administrator
  created_at: { type: Date, default: Date.now },
});


const Club = mongoose.model("Club", clubSchema, "clubandhubs");

// GET: Retrieve all clubs
router.get("/clubs", async (req, res) => {
  try {
    const clubs = await Club.find();
    console.log("Fetched clubs:", clubs);
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching clubs", error });
  }
});

// POST: Create a new club
router.post("/clubs", async (req, res) => {
  try {
    const { name, description, image_url, category, contact_email, admin } = req.body;
    const newClub = new Club({ name, description, image_url, category, contact_email, admin });
    await newClub.save();
    res.status(201).json(newClub);
  } catch (error) {
    res.status(500).json({ message: "Error creating club", error });
  }
});


router.put("/clubs/:id", async (req, res) => {
  try {
    const clubId = req.params.id;
    const { image_url, description, admin } = req.body;
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    // Verify that the logged in user (passed in the request) is the admin
    if (club.admin !== admin) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    // Update only the fields allowed
    club.image_url = image_url;
    club.description = description;
    await club.save();
    res.json(club);
  } catch (error) {
    res.status(500).json({ message: "Error updating club", error });
  }
});

router.delete("/clubs/:id", async (req, res) => {
  try {
    const clubId = req.params.id;
    const { admin } = req.body;
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    if (club.admin !== admin) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await Club.findByIdAndDelete(clubId);
    res.json({ message: "Club deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting club", error });
  }
});


module.exports = router;
