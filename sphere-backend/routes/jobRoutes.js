const express = require("express");
const multer = require("multer");
const path = require("path");
const Job = require("../models/Job");

const router = express.Router();

// Configure Multer for file uploads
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

// ====== POST /api/post-job ======
router.post("/post-job", upload.single("companyLogo"), async (req, res) => {
  try {
    const { title, company, location, description, salary, postedBy } = req.body;
    if (!title || !company || !location || !description || !postedBy) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    let companyLogoPath = req.file ? req.file.path : null;

    const job = new Job({ title, company, location, description, salary, postedBy, companyLogo: companyLogoPath });
    await job.save();

    return res.status(201).json({ message: "✅ Job posted successfully!", job });
  } catch (error) {
    console.error("❌ Error posting job:", error);
    return res.status(500).json({ error: error.message });
  }
});

// ====== GET /api/jobs ======
router.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error("❌ Error fetching jobs:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
