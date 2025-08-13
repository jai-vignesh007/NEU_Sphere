// models/Event.js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eventName: { type: String, required: true },
  date: { type: String, required: true },           // Format: YYYY-MM-DD
  time: { type: String, required: true },           // e.g., "10:00 AM"
  duration: { type: String },                       // e.g., "3 hours"
  venue: { type: String, required: true },
  entryFee: { type: String },                       // e.g., "Free" or "10 USD"
  description: { type: String, required: true },
  posterImageUrl: { type: String },                 // File path for the poster image
  category: { type: String },                       // e.g., "Academic", "Cultural"
  maxParticipants: { type: Number },
  registrationDeadline: { type: String },           // Format: YYYY-MM-DD or YYYY-MM-DD HH:MM
  organizer: {
    name: { type: String },
    email: { type: String },
    phone: { type: String }
  },
  tags: [String],
  status: { type: String, default: "Active" }
});

module.exports = mongoose.model("Event", eventSchema);
