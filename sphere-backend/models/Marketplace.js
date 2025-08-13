const mongoose = require("mongoose");

const MarketplaceSchema = new mongoose.Schema({
  title: String,
  sellerName: String,
  category: String,
  description: String,
  postedBy: String,
  mediaUrls: [String],
  phoneNumber: String,
  email: String,
  streetAddress: String,
  city: String,
  state: String,
  pincode: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});


module.exports = mongoose.model("Marketplace", MarketplaceSchema);
