// models/ClubAndHub.js
const mongoose = require('mongoose');

const clubAndHubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  image_url: {
    type: String
  },
  category: {
    type: String
  },
  contact_email: {
    type: String,
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ClubAndHub', clubAndHubSchema);
