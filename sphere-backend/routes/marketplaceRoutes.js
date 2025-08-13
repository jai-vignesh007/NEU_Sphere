const express = require("express");
const multer = require("multer");
const path = require("path");
const Marketplace = require("../models/Marketplace");

const router = express.Router();

// Configure Multer for image/video uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg", "image/png", "image/jpg", "image/webp", "image/gif",
    "video/mp4", "video/webm", "video/ogg", "video/quicktime"
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image and video files are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB max per file
});

// ====== POST /api/post-marketplace ======
router.post("/post-marketplace", upload.array("media", 5), async (req, res) => {
  try {
    const {
      title,
      sellerName,
      category,
      description,
      postedBy,
      phoneNumber,
      email,
      streetAddress,
      city,
      state,
      pincode,
    } = req.body;

    if (!title || !sellerName || !category || !description || !postedBy) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    const mediaUrls = req.files.map(file => `/uploads/${file.filename}`);

    const newMarketplaceItem = new Marketplace({
      title,
      sellerName,
      category,
      description,
      postedBy,
      mediaUrls,
      phoneNumber,
      email,
      streetAddress,
      city,
      state,
      pincode,
    });

    await newMarketplaceItem.save();
    return res.status(201).json({ message: "✅ Marketplace item posted successfully!", item: newMarketplaceItem });
  } catch (error) {
    console.error("❌ Error posting marketplace item:", error);
    return res.status(500).json({ error: error.message });
  }
});

// ====== GET /api/marketplaces ======
router.get("/marketplaces", async (req, res) => {
  try {
    const { category, search, page = 1, limit = 6 } = req.query;
    const filter = {};

    if (category && category !== "All Categories") {
      filter.category = new RegExp(`^${category}$`, "i");
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { title: regex },
        { category: regex },
        { description: regex }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Marketplace.countDocuments(filter);
    const items = await Marketplace.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalPages = Math.ceil(total / limit);

    res.json({ items, totalPages, currentPage: parseInt(page) });
  } catch (error) {
    console.error("❌ Error fetching marketplace items:", error);
    res.status(500).json({ error: error.message });
  }
});

// ====== GET /api/marketplaces/:id ======
router.get("/marketplaces/:id", async (req, res) => {
  try {
    const product = await Marketplace.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.error("❌ Error fetching product by ID:", error);
    res.status(500).json({ error: "Server error" });
  }
});



module.exports = router;
