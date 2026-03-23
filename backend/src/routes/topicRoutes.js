const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Topic = require('../models/Topic');

// ─────────────────────────────────────────────
// GET /api/topics
// Returns topics from DB, merged with the user's best score for each
// ─────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const user = req.user;
    const topics = await Topic.find().sort({ createdAt: 1 });

    // Calculate best score and last attempted for each topic from user history
    const topicsWithStats = topics.map(topic => {
      const history = user.quizHistory.filter(h => h.topic === topic.topicId);

      let bestScore = null;
      let totalQuestions = null;
      let lastAttempted = null;

      if (history.length > 0) {
        const bestAttempt = [...history].sort((a, b) => b.score - a.score)[0];
        const latestAttempt = [...history].sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt))[0];
        bestScore = bestAttempt.score;
        totalQuestions = bestAttempt.totalQuestions;
        lastAttempted = latestAttempt.attemptedAt;
      }

      return {
        id: topic.topicId,
        name: topic.name,
        icon: topic.icon,
        color: topic.color,
        description: topic.description,
        bestScore,
        totalQuestions,
        lastAttempted
      };
    });

    res.json({ success: true, topics: topicsWithStats });
  } catch (error) {
    console.error('get topics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch topics' });
  }
});

module.exports = router;

