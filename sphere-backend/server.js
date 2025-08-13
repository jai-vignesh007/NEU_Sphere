// server.js
require("dotenv").config();

const express    = require("express");
const mongoose   = require("mongoose");
const cors       = require("cors");
const path       = require("path");
const bcrypt     = require("bcryptjs");
const jwt        = require("jsonwebtoken");
const http       = require("http");
const socketIO   = require("socket.io");

// Models
const User       = require("./models/User");
const Post       = require("./models/Post");
const Follow     = require("./models/Follow");

// Route modules
const followRoutes             = require("./routes/followRoutes");
const friendsRoutes            = require("./routes/friendsRoutes");
const profileRouter            = require("./routes/profile");
const jobRoutes                = require("./routes/jobRoutes");
const gigRoutes                = require("./routes/gigRoutes");
const userRoutes               = require("./routes/userRoutes");
const clubRoutes               = require("./routes/clubRoutes");
const analyticsRoutes          = require("./routes/analyticsRoutes");
const eventRoutes              = require("./routes/eventRoutes");
const eventRegistrationRoutes  = require("./routes/eventRegistrationRoutes");
const marketplaceRoutes        = require("./routes/marketplaceRoutes");
const userClubsRoutes          = require("./routes/userclubsRoutes");

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'YOUR_SECRET_KEY';

const app = express();

// ─── MIDDLEWARE ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(cors({ origin: "*" }));

// Serve static uploads and public files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// ─── DATABASE CONNECTION ────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in .env");
  process.exit(1);
}
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

// ─── ROUTE MOUNTING ─────────────────────────────────────────────────────────────
// Analytics & Follow/Friends
app.use('/api/analytics', analyticsRoutes);
app.use('/api/follow',     followRoutes);
app.use('/api',             friendsRoutes);

// Job/Gig/Club
app.use('/api', jobRoutes);
app.use('/api', gigRoutes);
app.use('/api', clubRoutes);
app.use('/api', userClubsRoutes);

// ─── PROFILE ROUTES (must come BEFORE userRoutes to catch /:id/profile) ───────
app.use('/api/users', profileRouter);

// Events & Marketplace
app.use('/api', eventRoutes);
app.use('/api', eventRegistrationRoutes);
app.use('/api', marketplaceRoutes);

// User CRUD (signup/signin, etc.)
app.use('/api/users', userRoutes);

// ─── SIGNUP / SIGNIN ENDPOINTS ──────────────────────────────────────────────────
// Signup
app.post('/api/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password, dob, gender, type } = req.body;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@northeastern\.edu$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email must be a northeastern.edu address.' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'User already exists' });
    }
    if (!['admin','student'].includes(type)) {
      return res.status(400).json({ message: 'User type must be "admin" or "student".' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      firstName, lastName, email,
      password: hashedPassword,
      dob: new Date(dob),
      gender, type
    });
    await newUser.save();
    res.status(200).json({ message: 'Signup successful' });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// Signin
app.post('/api/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@northeastern\.edu$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Email must be a northeastern.edu address.' });
    }
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user._id, type: user.type },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.status(200).json({
      message: 'Sign-in successful',
      token,
      userId: user._id,    // ← add this
      type:   user.type
    });
    
    
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ message: 'Server error during signin' });
  }
});

// ─── CHATBOT ENDPOINT ───────────────────────────────────────────────────────────
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type":"application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user",   content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 150
      })
    });
    const data  = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    res.json({ reply: reply || "Sorry, I couldn't get a response." });
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    res.status(500).json({ reply: "I'm sorry, something went wrong." });
  }
});

// ─── CREATE POST ENDPOINT ───────────────────────────────────────────────────────
app.post('/api/posts', async (req, res) => {
  try {
    const { userId, content, imageUrl } = req.body;
    if (!userId || (!content && !imageUrl)) {
      return res.status(400).json({ message: "Invalid post data." });
    }
    const newPost = new Post({ userId, content, imageUrl });
    await newPost.save();

    const postData = {
      content, imageUrl,
      timestamp: newPost.timestamp,
      userId
    };
    const followers = await Follow.find({ followedId: userId });
    followers.forEach(follow => {
      io.to(`user_${follow.followerId}`).emit("newPost", postData);
    });
    io.to(`user_${userId}`).emit("newPost", postData);

    res.status(200).json({ message: "Post created", post: newPost });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Server error creating post" });
  }
});

// ─── SOCKET.IO INTEGRATION ─────────────────────────────────────────────────────
const server = http.createServer(app);
const io     = socketIO(server, { cors: { origin: "*" } });

io.on("connection", socket => {
  console.log("A user connected to Socket.IO");
  socket.on("joinRoom", userId => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined room user_${userId}`);
  });
  socket.on("newPost", data => {
    console.log("Server received newPost from client:", data);
    io.emit("newPost", data);
  });
  socket.on("disconnect", () => {
    console.log("A user disconnected from Socket.IO");
  });
});

// ─── TEST BROADCAST ENDPOINT ──────────────────────────────────────────────────
app.get('/api/testpost', (req, res) => {
  const postData = {
    content: "This is a test post",
    imageUrl: "",
    username: "TestUser",
    avatarUrl: "./assets/profile.jpg",
    timestamp: Date.now()
  };
  io.to('user_12345').emit('newPost', postData);
  io.to('user_67890').emit('newPost', postData);
  res.json({ message: "Test post broadcasted", postData });
});

// ─── START SERVER ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
