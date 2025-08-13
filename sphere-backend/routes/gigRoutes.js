const express = require("express");
const multer = require("multer");
const path = require("path");
const Gig = require("../models/Gig");

const router = express.Router();

// Configure Multer for gig images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});
const upload = multer({ storage });

// ====== POST /api/post-gig ======
router.post("/post-gig", upload.single("gigImage"), async (req, res) => {
  try {
    const { title, provider, location, price, gigCategory, skills, description, postedBy } = req.body;
    if (!title || !provider || !gigCategory || !description || !postedBy) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    let gigImagePath = req.file ? req.file.path : null;

    const gig = new Gig({ title, provider, location, price, gigCategory, skills, description, postedBy, gigImage: gigImagePath });
    await gig.save();

    return res.status(201).json({ message: "✅ Gig/Service posted successfully!", gig });
  } catch (error) {
    console.error("❌ Error posting gig:", error);
    return res.status(500).json({ error: error.message });
  }
});

// ====== GET /api/gigs ======
router.get("/gigs", async (req, res) => {
  try {
    const gigs = await Gig.find().sort({ createdAt: -1 });
    res.json(gigs);
  } catch (error) {
    console.error("❌ Error fetching gigs:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
