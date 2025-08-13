const mongoose = require("mongoose");

const followSchema = new mongoose.Schema({
  followerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  followedId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
});

// Add a compound index so a specific follower cannot follow the same user more than once.
followSchema.index({ followerId: 1, followedId: 1 }, { unique: true });

module.exports = mongoose.model("Follow", followSchema);
