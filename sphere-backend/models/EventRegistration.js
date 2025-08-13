const mongoose = require("mongoose");

const eventRegistrationSchema = new mongoose.Schema({
  eventId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Event", 
    required: true 
  },
  studentName: { 
    type: String, 
    required: true 
  },
  studentId: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String 
  },
  comments: { 
    type: String 
  },
  registrationDate: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model("EventRegistration", eventRegistrationSchema);
