const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Socialiser = require('../models/Socialiser');
const Dating = require('../models/Dating');
const auth = require('../middleware/auth');

// Helper function to get the appropriate model
const getUserModel = (userType) => {
  return userType === 'socialiser' ? Socialiser : Dating;
};

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'profilePicture') {
      cb(null, path.join(uploadsDir, 'profiles'));
    } else if (file.fieldname === 'introductoryVideo') {
      cb(null, path.join(uploadsDir, 'videos'));
    } else {
      cb(null, uploadsDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'profilePicture') {
    // Accept images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for profile picture'), false);
    }
  } else if (file.fieldname === 'introductoryVideo') {
    // Accept videos
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for images
  },
  fileFilter: fileFilter
});

const videoUpload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB for videos
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  }
});

// Create subdirectories
[path.join(uploadsDir, 'profiles'), path.join(uploadsDir, 'videos')].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Middleware to serve uploaded files
router.use('/uploads', express.static(uploadsDir));

// Complete Socialiser Profile
router.post('/socialiser/complete', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    const userId = req.userId;
    const userType = req.userType;

    // Verify userType matches
    if (userType !== 'socialiser') {
      return res.status(403).json({ message: 'Unauthorized: Invalid user type' });
    }

    const { firstName, lastName, bio } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({ message: 'First name and last name are required' });
    }

    const updateData = {
      firstName,
      lastName,
      bio: bio || '',
      profileCompleted: true,
      updatedAt: Date.now(),
    };

    if (req.file) {
      updateData.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const user = await Socialiser.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile completed successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: 'socialiser',
        profilePicture: user.profilePicture,
        bio: user.bio,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Complete Dating Profile
router.post('/dating/complete', auth, (req, res, next) => {
  const uploadFields = multer({
    storage: storage,
    limits: {
      fileSize: 100 * 1024 * 1024, // 100MB for videos
    },
    fileFilter: (req, file, cb) => {
      if (file.fieldname === 'profilePicture') {
        if (file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only image files are allowed for profile picture'), false);
        }
      } else if (file.fieldname === 'introductoryVideo') {
        if (file.mimetype.startsWith('video/')) {
          cb(null, true);
        } else {
          cb(new Error('Only video files are allowed'), false);
        }
      } else {
        cb(null, true);
      }
    }
  }).fields([
    { name: 'profilePicture', maxCount: 1 },
    { name: 'introductoryVideo', maxCount: 1 }
  ]);
  
  uploadFields(req, res, next);
}, async (req, res) => {
  try {
    const userId = req.userId;
    const userType = req.userType;

    // Verify userType matches
    if (userType !== 'dating') {
      return res.status(403).json({ message: 'Unauthorized: Invalid user type' });
    }

    const { firstName, lastName, bio, hobbies, gender, occupation, age, location, interests } = req.body;

    // Debug: Log received data (remove in production)
    console.log('Received form data:', { firstName, lastName, bio, hobbies, gender, occupation, age, location, interests });

    // Validation - check for empty strings and undefined/null
    if (!firstName || (typeof firstName === 'string' && !firstName.trim())) {
      return res.status(400).json({ message: 'First name is required' });
    }
    if (!lastName || (typeof lastName === 'string' && !lastName.trim())) {
      return res.status(400).json({ message: 'Last name is required' });
    }
    if (!bio || (typeof bio === 'string' && !bio.trim())) {
      return res.status(400).json({ message: 'Bio is required' });
    }
    if (!hobbies || (typeof hobbies === 'string' && !hobbies.trim())) {
      return res.status(400).json({ message: 'Hobbies are required' });
    }
    if (!gender || gender === '') {
      return res.status(400).json({ message: 'Gender is required' });
    }
    if (!occupation || occupation === '') {
      return res.status(400).json({ message: 'Occupation is required' });
    }
    if (!age || age === '' || age === '0' || age === 0) {
      return res.status(400).json({ message: 'Age is required and must be between 18 and 100' });
    }
    if (!location || (typeof location === 'string' && !location.trim())) {
      return res.status(400).json({ message: 'Location is required' });
    }
    if (!interests || (typeof interests === 'string' && !interests.trim())) {
      return res.status(400).json({ message: 'Interests are required' });
    }

    if (!req.files || !req.files.profilePicture || req.files.profilePicture.length === 0) {
      return res.status(400).json({ message: 'Profile picture is required' });
    }

    if (!req.files || !req.files.introductoryVideo || req.files.introductoryVideo.length === 0) {
      return res.status(400).json({ message: 'Introductory video is required' });
    }

    // Parse hobbies and interests (they come as comma-separated strings)
    const hobbiesArray = typeof hobbies === 'string' ? hobbies.split(',').map(h => h.trim()).filter(h => h) : hobbies;
    const interestsArray = typeof interests === 'string' ? interests.split(',').map(i => i.trim()).filter(i => i) : interests;

    // Validate interests array
    if (!interestsArray || interestsArray.length === 0) {
      return res.status(400).json({ message: 'At least one interest is required' });
    }

    // Validate age
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      return res.status(400).json({ message: 'Age must be between 18 and 100' });
    }

    const updateData = {
      firstName,
      lastName,
      bio,
      hobbies: hobbiesArray,
      gender,
      occupation,
      age: ageNum,
      location: location.trim(),
      interests: interestsArray,
      profilePicture: `/uploads/profiles/${req.files.profilePicture[0].filename}`,
      introductoryVideo: `/uploads/videos/${req.files.introductoryVideo[0].filename}`,
      profileCompleted: true,
      updatedAt: Date.now(),
    };

    const user = await Dating.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile completed successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: 'dating',
        profilePicture: user.profilePicture,
        bio: user.bio,
        hobbies: user.hobbies,
        gender: user.gender,
        occupation: user.occupation,
        age: user.age,
        location: user.location,
        interests: user.interests,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update Socialiser Profile
router.put('/socialiser/update', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    const userId = req.userId;
    const userType = req.userType;

    // Verify userType matches
    if (userType !== 'socialiser') {
      return res.status(403).json({ message: 'Unauthorized: Invalid user type' });
    }

    const { firstName, lastName, bio } = req.body;
    
    console.log('Update socialiser - Received data:', { firstName, lastName, bio, hasFile: !!req.file });

    if (!firstName || !firstName.trim() || !lastName || !lastName.trim()) {
      return res.status(400).json({ message: 'First name and last name are required' });
    }

    const updateData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      bio: bio ? bio.trim() : '',
      updatedAt: Date.now(),
    };

    // Only update profile picture if a new one is provided
    if (req.file) {
      updateData.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const user = await Socialiser.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: 'socialiser',
        profilePicture: user.profilePicture,
        bio: user.bio,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update Dating Profile
router.put('/dating/update', auth, (req, res, next) => {
  const uploadFields = multer({
    storage: storage,
    limits: {
      fileSize: 100 * 1024 * 1024, // 100MB for videos
    },
    fileFilter: (req, file, cb) => {
      if (file.fieldname === 'profilePicture') {
        if (file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only image files are allowed for profile picture'), false);
        }
      } else if (file.fieldname === 'introductoryVideo') {
        if (file.mimetype.startsWith('video/')) {
          cb(null, true);
        } else {
          cb(new Error('Only video files are allowed'), false);
        }
      } else {
        cb(null, true);
      }
    }
  }).fields([
    { name: 'profilePicture', maxCount: 1 },
    { name: 'introductoryVideo', maxCount: 1 }
  ]);
  
  uploadFields(req, res, next);
}, async (req, res) => {
  try {
    const userId = req.userId;
    const userType = req.userType;

    // Verify userType matches
    if (userType !== 'dating') {
      return res.status(403).json({ message: 'Unauthorized: Invalid user type' });
    }

    const { firstName, lastName, bio, hobbies, gender, occupation, age, location, interests } = req.body;
    
    console.log('Update dating - Received data:', { 
      firstName, lastName, bio, hobbies, gender, occupation, age, location, interests,
      hasProfilePicture: !!(req.files && req.files.profilePicture),
      hasVideo: !!(req.files && req.files.introductoryVideo)
    });

    // Validation
    if (!firstName || !firstName.trim() || !lastName || !lastName.trim()) {
      return res.status(400).json({ message: 'First name and last name are required' });
    }
    if (!bio || !bio.trim()) {
      return res.status(400).json({ message: 'Bio is required' });
    }
    if (!hobbies || !hobbies.trim()) {
      return res.status(400).json({ message: 'Hobbies are required' });
    }
    if (!gender) {
      return res.status(400).json({ message: 'Gender is required' });
    }
    if (!occupation) {
      return res.status(400).json({ message: 'Occupation is required' });
    }
    if (!age || age === '' || age === '0') {
      return res.status(400).json({ message: 'Age is required and must be between 18 and 100' });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ message: 'Location is required' });
    }
    if (!interests || !interests.trim()) {
      return res.status(400).json({ message: 'Interests are required' });
    }

    // Parse hobbies and interests
    const hobbiesArray = typeof hobbies === 'string' ? hobbies.split(',').map(h => h.trim()).filter(h => h) : hobbies;
    const interestsArray = typeof interests === 'string' ? interests.split(',').map(i => i.trim()).filter(i => i) : interests;

    if (!interestsArray || interestsArray.length === 0) {
      return res.status(400).json({ message: 'At least one interest is required' });
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      return res.status(400).json({ message: 'Age must be between 18 and 100' });
    }

    const updateData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      bio: bio.trim(),
      hobbies: hobbiesArray,
      gender,
      occupation,
      age: ageNum,
      location: location.trim(),
      interests: interestsArray,
      updatedAt: Date.now(),
    };

    // Only update files if new ones are provided
    if (req.files && req.files.profilePicture && req.files.profilePicture.length > 0) {
      updateData.profilePicture = `/uploads/profiles/${req.files.profilePicture[0].filename}`;
    }
    if (req.files && req.files.introductoryVideo && req.files.introductoryVideo.length > 0) {
      updateData.introductoryVideo = `/uploads/videos/${req.files.introductoryVideo[0].filename}`;
    }

    const user = await Dating.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: 'dating',
        profilePicture: user.profilePicture,
        bio: user.bio,
        hobbies: user.hobbies,
        gender: user.gender,
        occupation: user.occupation,
        age: user.age,
        location: user.location,
        interests: user.interests,
        introductoryVideo: user.introductoryVideo,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    console.error('Error updating dating profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user profile
router.get('/me', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const userType = req.userType;

    if (!userType || !['socialiser', 'dating'].includes(userType)) {
      return res.status(400).json({ message: 'Invalid user type' });
    }

    const UserModel = getUserModel(userType);
    const user = await UserModel.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Add userType to response
    const userData = user.toObject();
    userData.userType = userType;
    
    res.json(userData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

