const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    trim: true,
    default: null,
  },
  isProfileComplete: {
    type: Boolean,
    default: false,
  },
  quizHistory: [
    {
      topic: String,
      score: Number,
      totalQuestions: Number,
      accuracy: Number,
      timeTaken: Number, // in seconds
      answeredAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
