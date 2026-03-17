const express = require('express');
const router = express.Router();
const { sendOTP, verifyOTP, completeProfile, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/complete-profile', protect, completeProfile);
router.get('/me', protect, getMe);

module.exports = router;
