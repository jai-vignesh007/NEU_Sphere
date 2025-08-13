// routes/eventRoutes.js
const express = require("express");
const router = express.Router();
const path = require("path");
const multer = require("multer");
const Event = require("../models/Event");

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Files will be stored in the "uploads" folder
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Create a new event
// POST /api/events
router.post("/event", upload.single("poster"), async (req, res) => {
  try {
    const {
      eventName,
      date,
      time,
      duration,
      venue,
      entryFee,
      description,
      category,
      maxParticipants,
      registrationDeadline,
      organizerName,
      organizerEmail,
      organizerPhone,
      tags,
      status
    } = req.body;

    const newEvent = new Event({
      eventName,
      date,
      time,
      duration,
      venue,
      entryFee,
      description,
      posterImageUrl: req.file ? `http://localhost:5001/uploads/${req.file.filename}` : "",
      category,
      maxParticipants: maxParticipants ? parseInt(maxParticipants) : undefined,
      registrationDeadline,
      organizer: {
        name: organizerName,
        email: organizerEmail,
        phone: organizerPhone
      },
      tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
      status: status || "Active"
    });

    await newEvent.save();
    return res.status(201).json({ message: "Event created successfully", event: newEvent });
  } catch (error) {
    console.error("Error creating event:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get all events
// GET /api/events
router.get("/event", async (req, res) => {
  try {
    const events = await Event.find({});
    return res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update an event (PUT /api/event/:id)
router.put("/event/:id", upload.single("poster"), async (req, res) => {
  try {
    const eventId = req.params.id;
    const updateData = { ...req.body };
    if (req.file) {
      updateData.posterImageUrl = "http://localhost:5001/uploads/" + req.file.filename;
    }
    if (updateData.tags) {
      updateData.tags = updateData.tags.split(",").map(tag => tag.trim());
    }
    const updatedEvent = await Event.findByIdAndUpdate(eventId, updateData, { new: true });
    // If no event is found, send 404
    if (!updatedEvent) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json({ message: "Event updated successfully", event: updatedEvent });
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete an event (DELETE /api/event/:id)
router.delete("/event/:id", async (req, res) => {
  try {
    const eventId = req.params.id;
    const deletedEvent = await Event.findByIdAndDelete(eventId);
    if (!deletedEvent) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
