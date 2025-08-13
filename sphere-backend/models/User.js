// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName:  { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  dob:       { type: Date, required: true },
  gender:    { type: String, required: true },
  // Role field without default—must be explicitly provided and be either 'admin' or 'student'
  type:      { type: String, enum: ['admin', 'student'] ,default: 'student'},
  // Optional profile image field.
  image:     { type: String, default: null }
});

module.exports = mongoose.model('User', userSchema);
