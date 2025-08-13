// routes/analyticsRoutes.js

const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Job = require("../models/Job");
const Marketplace = require("../models/Marketplace"); 
const Event = require("../models/Event");          // or your event model path
const ClubAndHub = require("../models/ClubAndHub"); // or your clubs/hubs model path
const Gig = require("../models/Gig");             // or your gigs model path

router.get('/dashboardCounts', async (req, res) => {
  try {
    // Get the total counts from the respective collections
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalMarketplace = await Marketplace.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalClubsAndHubs = await ClubAndHub.countDocuments();
    const totalGigs = await Gig.countDocuments();   // if you want gig counts as well

    res.status(200).json({
      totalUsers,
      totalJobs,
      totalMarketplace,
      totalEvents,
      totalClubsAndHubs,
      totalGigs
    });
  } catch (err) {
    console.error("Error fetching dashboard counts:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
