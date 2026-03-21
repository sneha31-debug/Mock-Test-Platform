const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateQuizQuestions } = require('../services/aiService');

// Map topic IDs to pretty names for the LLM prompt
const TOPIC_NAMES = {
  gk: 'General Knowledge',
  science: 'Science and Nature',
  math: 'Mathematics',
  history: 'History',
  tech: 'Technology',
  english: 'English Language',
  geo: 'Geography',
  current: 'Current Affairs'
};

// Simple pseudo-cache to avoid spamming the LLM if a user reloads the page
// In production, use Redis
const questionCache = {};

router.get('/generate/:topicId', protect, async (req, res) => {
  try {
    const { topicId } = req.params;
    const topicName = TOPIC_NAMES[topicId];

    if (!topicName) {
      return res.status(400).json({ success: false, message: 'Invalid topic ID' });
    }

    // Check cache
    const cacheKey = `${req.user._id}_${topicId}`;
    if (questionCache[cacheKey]) {
      // Return cached questions if they requested this very recently
      // For simplicity, we just clear it upon quiz completion (Phase 5)
      return res.json({ success: true, questions: questionCache[cacheKey] });
    }

    // Call Gemini!
    const questions = await generateQuizQuestions(topicName);
    
    // Store in cache
    questionCache[cacheKey] = questions;

    res.json({ success: true, questions });
  } catch (error) {
    if (error.message === 'GEMINI_API_KEY_MISSING') {
      return res.status(400).json({ 
        success: false, 
        message: 'Gemini API Key is missing. Please add it to your backend .env file.',
        isMissingKey: true 
      });
    }
    res.status(500).json({ success: false, message: 'Failed to generate questions. Model may be busy.' });
  }
});

module.exports = router;
