const express = require('express');
const bcrypt = require('bcrypt'); // or bcryptjs if you prefer
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const User = require('../models/User');
const Job = require('../models/Job');
const verifyAdmin = require('../middleware/verifyAdmin');
const { sendWarningEmail } = require("../mailer");

const router = express.Router();

// ========================================================
// Configuration & Utility Functions
// ========================================================

// JWT secret should ideally come from an environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'YOUR_SECRET_KEY';

// Regular expressions for input validation
const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
const nameRegex = /^[a-zA-Z\s]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

// ========================================================
// Multer Setup: File Uploads (Profile Images)
// ========================================================

const allowedImageTypes = /jpeg|jpg|png|gif/;

const fileFilter = (req, file, cb) => {
  const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedImageTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only JPEG, PNG, and GIF are allowed.'));
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './images'); // Ensure the folder exists
  },
  filename: (req, file, cb) => {
    // Append timestamp for uniqueness along with the email
    const ext = path.extname(file.originalname);
    const filename = `${req.body.email}-${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ storage, fileFilter });

// ========================================================
// Routes
// ========================================================

/**
 * 1. Create User (Registration)
 *    Endpoint: POST /api/users/create
 *    Expected payload: { firstName, lastName, email, password, dob, gender, type }
 *    - The type must be provided explicitly (must be either "admin" or "student").
 */
router.post('/create', async (req, res) => {
  try {
    const { firstName, lastName, email, password, dob, gender, type } = req.body;
    
    // Check that all fields are provided, including type
    if (!firstName || !lastName || !email || !password || !dob || !gender || !type) {
      return res.status(400).json({ error: 'All fields, including type, are required.' });
    }
    
    // Validate that the type is one of the allowed values.
    if (!['admin', 'student'].includes(type)) {
      return res.status(400).json({ error: 'User type must be either "admin" or "student".' });
    }
    
    // Validate email address (e.g. restrict to Northeastern if needed)
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }
    
    // Validate first and last name
    if (!nameRegex.test(firstName) || !nameRegex.test(lastName)) {
      return res.status(400).json({ error: 'Name contains invalid characters.' });
    }
    
    // Validate password format
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ error: 'Password does not meet complexity requirements.' });
    }
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists.' });
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user; include type as provided
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      dob: new Date(dob),  // Converting string to Date
      gender,
      type
    });
    
    await newUser.save();
    res.status(201).json({ message: 'User created successfully.' });
  } catch (error) {
    console.error('Error in POST /create:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 2. User Login
 *    Endpoint: POST /api/users/login
 *    Expected payload: { email, password }
 *    Returns a JWT token and user type.
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials.' });
    
    const token = jwt.sign(
      { userId: user._id, type: user.type },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    res.status(200).json({
      success: true,
      token,
      type: user.type,
      message: 'Login successful'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 3. Upload Profile Image
 *    Endpoint: POST /api/users/uploadImage
 *    Form-data should include an "image" field and the "email" of the user.
 */
router.post('/uploadImage', (req, res) => {
  upload.single('image')(req, res, async function (err) {
    if (err) return res.status(400).json({ error: err.message });
    
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required.' });
      
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ error: 'User not found.' });
      
      if (user.image) {
        return res.status(400).json({ error: 'Image already exists for this user.' });
      }
      
      user.image = `/images/${req.file.filename}`;
      await user.save();
      res.status(201).json({
        message: 'Image uploaded successfully.',
        filePath: user.image
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * 4. Edit User Details
 *    Endpoint: PUT /api/users/edit
 *    Expected payload: { email, fullName?, password? }
 *    - Edits are based on the user email.
 */
router.put('/edit', async (req, res) => {
  try {
    const { email, firstName, lastName, dob, gender, password } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (dob) user.dob = new Date(dob);
    if (gender) user.gender = gender;
    if (password) user.password = await bcrypt.hash(password, 10);
    
    await user.save();
    res.status(200).json({ message: 'User updated successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/**
 * 5. Delete User
 *    Endpoint: DELETE /api/users/delete
 *    Expected payload: { email }
 */
router.delete('/delete', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    
    const user = await User.findOneAndDelete({ email });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    
    res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 6. Create Job (Admin Only)
 *    Endpoint: POST /api/jobs/create
 *    Expected payload: { companyName, jobTitle, description, salary }
 */
router.post('/jobs/create', verifyAdmin, async (req, res) => {
  try {
    const { companyName, jobTitle, description, salary } = req.body;
    
    if (!companyName || !jobTitle || !description || !salary) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    
    const newJob = new Job({ companyName, jobTitle, description, salary });
    await newJob.save();
    res.status(201).json({
      message: 'Job created successfully.',
      job: newJob
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 7. Get All Jobs (Public)
 *    Endpoint: GET /api/jobs
 */
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find();
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 8. Get All Users (Admin Only)
 *    Endpoint: GET /api/users/getAll
 *    Returns selected user fields.
 */
router.get('/getAll', verifyAdmin, async (req, res) => {
  try {
    const users = await User.find({}, 'fullName email type image');
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 9. Send Warning Email to a User (Admin Only)
 *    Endpoint: POST /api/users/:id/warn
 *    Optionally send a custom warning message.
 */
router.post('/:id/warn', verifyAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const warningMessage = req.body.warningMessage || 
      'This is a warning due to policy violations. Please adhere to the community guidelines.';
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    
    await sendWarningEmail(user.email, user.fullName, warningMessage);
    res.status(200).json({ message: 'Warning email sent successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 10. Get All Users (Reference)
 *     Endpoint: GET /api/users
 *     Returns all users without passwords.
 */
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    console.error('Error retrieving users:', error);
    res.status(500).json({ error: 'Error retrieving users' });
  }
});

module.exports = router;
