const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateQuizQuestions } = require('../services/aiService');
const Topic = require('../models/Topic');

router.get('/generate/:topicId', protect, async (req, res) => {
  try {
    const { topicId } = req.params;
    const topicDoc = await Topic.findOne({ topicId });

    if (!topicDoc) {
      return res.status(400).json({ success: false, message: 'Invalid topic ID' });
    }

    // Always call Gemini to ensure fresh, unique questions every time!
    const questions = await generateQuizQuestions(topicDoc.name);

    res.json({ success: true, questions });
  } catch (error) {
    if (error.message === 'GEMINI_API_KEY_MISSING') {
      return res.status(400).json({
        success: false,
        message: 'Gemini API Key is missing. Please add it to your backend .env file.',
        isMissingKey: true
      });
    }
    if (error.message.includes('cooling down')) {
      return res.status(429).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message || 'Failed to generate questions.' });
  }
});

router.post('/submit', protect, async (req, res) => {
  try {
    const { topic, score, totalQuestions, accuracy, timeTaken, questions, userAnswers } = req.body;


    // Push the new quiz attempt to User model
    req.user.quizHistory.push({
      topic,
      score,
      totalQuestions,
      accuracy,
      timeTaken,
      questions,
      userAnswers
    });
    
    await req.user.save();

    res.json({ success: true, message: 'Quiz results saved successfully' });
  } catch (error) {
    console.error('Failed to submit quiz:', error);
    res.status(500).json({ success: false, message: 'Failed to save quiz results' });
  }
});

module.exports = router;
