const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// The 8 topics as requested by the user
const TOPICS = [
  { id: 'gk', name: 'General Knowledge', icon: '🌍', color: '#6C63FF' },
  { id: 'science', name: 'Science and Nature', icon: '🔬', color: '#22C55E' },
  { id: 'math', name: 'Mathematics', icon: '📐', color: '#F59E0B' },
  { id: 'history', name: 'History', icon: '🏛️', color: '#8B5CF6' },
  { id: 'tech', name: 'Technology', icon: '💻', color: '#3B82F6' },
  { id: 'english', name: 'English Language', icon: '📚', color: '#EC4899' },
  { id: 'geo', name: 'Geography', icon: '🗺️', color: '#14B8A6' },
  { id: 'current', name: 'Current Affairs', icon: '📰', color: '#EF4444' }
];

// ─────────────────────────────────────────────
// GET /api/topics
// Returns the list of topics, merged with the user's best score for each
// ─────────────────────────────────────────────
router.get('/', protect, (req, res) => {
  try {
    const user = req.user;
    
    // Calculate best score and last attempted for each topic from user history
    const topicsWithStats = TOPICS.map(topic => {
      const history = user.quizHistory.filter(h => h.topic === topic.id);
      
      let bestScore = null;
      let totalQuestions = null;
      let lastAttempted = null;

      if (history.length > 0) {
        // Sort by score descending to get best score
        const bestAttempt = [...history].sort((a, b) => b.score - a.score)[0];
        // Sort by date descending to get last attempted date
        const latestAttempt = [...history].sort((a, b) => new Date(b.answeredAt) - new Date(a.answeredAt))[0];

        bestScore = bestAttempt.score;
        totalQuestions = bestAttempt.totalQuestions;
        lastAttempted = latestAttempt.answeredAt;
      }

      return {
        ...topic,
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
