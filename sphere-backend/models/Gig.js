const mongoose = require("mongoose");

const GigSchema = new mongoose.Schema({
  title: { type: String, required: true },
  provider: { type: String, required: true },
  location: { type: String },
  price: { type: String },
  gigCategory: { type: String, required: true },
  skills: { type: String },
  description: { type: String, required: true },
  postedBy: { type: String, required: true },
  gigImage: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Gig", GigSchema);
