const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  userType: {
    type: String,
    required: true,
    enum: ['socialiser', 'dating'],
  },
  // Profile completion status
  profileCompleted: {
    type: Boolean,
    default: false,
  },
  // Common profile fields
  profilePicture: {
    type: String,
    default: '',
  },
  bio: {
    type: String,
    default: '',
    maxlength: 500,
  },
  // Dating-specific fields
  gender: {
    type: String,
    enum: ['male', 'female', 'trans'],
  },
  occupation: {
    type: String,
    enum: ['student', 'working'],
  },
  hobbies: {
    type: [String],
    default: [],
  },
  introductoryVideo: {
    type: String,
    default: '',
  },
  // Additional dating fields
  age: {
    type: Number,
    min: 18,
    max: 100,
  },
  location: {
    type: String,
    default: '',
  },
  interests: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);


