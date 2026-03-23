const OTP = require('../models/OTP');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper: Generate random 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Helper: Sign JWT
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// ─────────────────────────────────────────────
// POST /api/auth/send-otp
// Body: { phone }
// ─────────────────────────────────────────────
exports.sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit Indian mobile number.' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 5) * 60 * 1000);

    // Delete any existing OTP for this phone
    await OTP.deleteMany({ phone });

    // Save new OTP
    await OTP.create({ phone, otp, expiresAt });

    // ── In production, replace the log below with actual SMS sending ──
    // Example: await twilioClient.messages.create({ to: `+91${phone}`, body: `Your OTP is ${otp}` })
    console.log(`📩 OTP for ${phone}: ${otp}`); // DEVELOPMENT ONLY

    res.json({
      success: true,
      message: 'OTP sent successfully.',
      // NOTE: Remove `otp` field in production — only for dev/testing
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    });
  } catch (error) {
    console.error('sendOTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' });
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/verify-otp
// Body: { phone, otp }
// ─────────────────────────────────────────────
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    console.log(`[verifyOTP] Attempting to verify: Phone=${phone}, SuppliedOTP=${otp}`);

    if (!phone || !otp) {
      console.log(`[verifyOTP] Missing phone or otp`);
      return res.status(400).json({ success: false, message: 'Phone and OTP are required.' });
    }

    const otpRecord = await OTP.findOne({ phone, verified: false });

    if (!otpRecord) {
      console.log(`[verifyOTP] No OTP record found for phone ${phone}`);
      return res.status(400).json({ success: false, message: 'No OTP found. Please request a new one.' });
    }

    if (new Date() > otpRecord.expiresAt) {
      console.log(`[verifyOTP] OTP expired for phone ${phone}`);
      await OTP.deleteMany({ phone });
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (otpRecord.otp !== otp) {
      console.log(`[verifyOTP] OTP EXPIRED OR MISMATCH! DB_OTP=${otpRecord.otp}, Supplied=${otp}`);
      return res.status(400).json({ success: false, message: `Invalid OTP. Please try again. (Hint: expected ${otpRecord.otp})` });
    }

    console.log(`[verifyOTP] OTP matched successfully!`);

    // Mark OTP as used
    otpRecord.verified = true;
    await otpRecord.save();

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      message: 'OTP verified successfully.',
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        isProfileComplete: user.isProfileComplete,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('verifyOTP error:', error);
    res.status(500).json({ success: false, message: 'Verification failed. Please try again.' });
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/complete-profile
// Body: { name }
// Headers: Authorization: Bearer <token>
// ─────────────────────────────────────────────
exports.completeProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please provide a valid name (at least 2 characters).' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: name.trim(), isProfileComplete: true },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        isProfileComplete: user.isProfileComplete,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('completeProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// ─────────────────────────────────────────────
// GET /api/auth/me
// Headers: Authorization: Bearer <token>
// ─────────────────────────────────────────────
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-__v');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};
