const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const User = require('../models/User');
const Topic = require('../models/Topic');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// ─────────────────────────────────────────────
// GET /api/admin/stats
// System-wide aggregate stats
// ─────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const allStudents = await User.find({ role: 'student' }).select('quizHistory');

    let totalQuizzes = 0;
    let totalAccuracy = 0;
    let accuracyCount = 0;

    allStudents.forEach(student => {
      totalQuizzes += student.quizHistory.length;
      student.quizHistory.forEach(attempt => {
        if (attempt.accuracy != null) {
          totalAccuracy += attempt.accuracy;
          accuracyCount++;
        }
      });
    });

    const avgAccuracy = accuracyCount > 0 ? Math.round(totalAccuracy / accuracyCount) : 0;

    res.json({
      success: true,
      stats: { totalUsers, totalQuizzes, avgAccuracy }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

// ─────────────────────────────────────────────
// GET /api/admin/users
// List all students with summarized stats
// ─────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-__v');

    const studentSummaries = students.map(s => {
      const history = s.quizHistory || [];
      const totalAttempts = history.length;
      const avgAccuracy = totalAttempts > 0
        ? Math.round(history.reduce((sum, h) => sum + (h.accuracy || 0), 0) / totalAttempts)
        : 0;
      const lastAttempt = totalAttempts > 0
        ? history.sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt))[0].attemptedAt
        : null;

      return {
        _id: s._id,
        name: s.name || 'Unnamed',
        phone: s.phone,
        isProfileComplete: s.isProfileComplete,
        createdAt: s.createdAt,
        totalAttempts,
        avgAccuracy,
        lastAttempt,
      };
    });

    res.json({ success: true, students: studentSummaries });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// ─────────────────────────────────────────────
// GET /api/admin/users/:id
// Full history of a specific student
// ─────────────────────────────────────────────
router.get('/users/:id', async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-__v');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    console.error('Admin user detail error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch student' });
  }
});

// ─────────────────────────────────────────────
// TOPIC MANAGEMENT
// ─────────────────────────────────────────────

// GET /api/admin/topics
router.get('/topics', async (req, res) => {
  try {
    const topics = await Topic.find().sort({ createdAt: 1 });
    res.json({ success: true, topics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch topics' });
  }
});

// POST /api/admin/topics
router.post('/topics', async (req, res) => {
  try {
    const { topicId, name, icon, color, description } = req.body;
    if (!topicId || !name) {
      return res.status(400).json({ success: false, message: 'topicId and name are required' });
    }
    const existing = await Topic.findOne({ topicId });
    if (existing) return res.status(400).json({ success: false, message: 'Topic ID already exists' });

    const topic = await Topic.create({ topicId, name, icon, color, description });
    res.status(201).json({ success: true, topic });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({ success: false, message: 'Failed to create topic' });
  }
});

// PUT /api/admin/topics/:topicId
router.put('/topics/:topicId', async (req, res) => {
  try {
    const topic = await Topic.findOneAndUpdate(
      { topicId: req.params.topicId },
      req.body,
      { new: true }
    );
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
    res.json({ success: true, topic });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update topic' });
  }
});

// DELETE /api/admin/topics/:topicId
router.delete('/topics/:topicId', async (req, res) => {
  try {
    await Topic.findOneAndDelete({ topicId: req.params.topicId });
    res.json({ success: true, message: 'Topic deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete topic' });
  }
});

module.exports = router;
