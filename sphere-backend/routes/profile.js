// routes/profile.js (or wherever you define your Express routes)
const express = require('express');
const router  = express.Router();

const User   = require('../models/User');
const Follow = require('../models/Follow');    // your Follow model
const Post   = require('../models/Post');      // if you want to count posts too

// GET /api/users/:id/profile
router.get('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Verify user exists (optional but good practice)
    const user = await User.findById(id).select('firstName lastName').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });

    // 2. Count followers & following
    const [ followersCount, followingCount, postsCount ] = await Promise.all([
      Follow.countDocuments({ followedId: id }),
      Follow.countDocuments({ followerId: id }),
      Post.countDocuments({ author: id })   // adjust if you store posts differently
    ]);

    // 3. Return the JSON
    res.json({
      firstName: user.firstName,
      lastName:  user.lastName,
      followers: followersCount,
      following: followingCount,
      posts:     postsCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
