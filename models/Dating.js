const mongoose = require('mongoose');

const datingSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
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
  // Profile completion status
  profileCompleted: {
    type: Boolean,
    default: false,
  },
  // Profile fields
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
    required: true,
    min: 18,
    max: 100,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  interests: {
    type: [String],
    required: true,
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'At least one interest is required'
    }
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

module.exports = mongoose.model('Dating', datingSchema, 'datingusers');

