const express = require("express");
const router = express.Router();
const multer = require("multer");
const EventRegistration = require("../models/EventRegistration");
// routes/eventRegistrationRoutes.js
const Event = require("../models/Event");

const { sendRegistrationEmail } = require("../mailer");

// Use multer to parse multipart form data with no files
const upload = multer();

// Register for an event (POST /api/eventRegistration/:id/register)
router.post("/eventRegistration/:id/register", upload.none(), async (req, res) => {
  try {
    const eventId = req.params.id;
    // Expecting these fields in req.body:
    const { studentName, studentId, email, phone, comments } = req.body;

    // Create new registration
    const registration = new EventRegistration({
      eventId,
      studentName,
      studentId,
      email,
      phone,
      comments
    });

     // Retrieve the event details to get the actual event name.
     const event = await Event.findById(eventId);
     const eventName = event ? event.eventName : "the event";
 
     // Now send the email with the specific event name.
     await sendRegistrationEmail(email, studentName, eventName);

    await registration.save();
    
   
    return res.status(201).json({ message: "Registration successful", registration });
  } catch (error) {
    console.error("Error registering for event:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// (Optional) Get all registrations for a specific event
router.get("/eventRegistration/:id/registrations", async (req, res) => {
  try {
    const eventId = req.params.id;
    const registrations = await EventRegistration.find({ eventId });
    return res.status(200).json(registrations);
  } catch (error) {
    console.error("Error fetching registrations:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
