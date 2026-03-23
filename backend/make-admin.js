/**
 * make-admin.js - Run once to promote your account to Admin.
 * Usage: node make-admin.js +91XXXXXXXXXX
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

async function promote() {
  const phone = process.argv[2];
  if (!phone) {
    console.error('❌ Usage: node make-admin.js +91XXXXXXXXXX');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mock-test');
  console.log('✅ MongoDB Connected');

  const user = await User.findOneAndUpdate(
    { phone },
    { role: 'admin' },
    { new: true }
  );

  if (!user) {
    console.error(`❌ No user found with phone: ${phone}`);
    console.log('Tip: Make sure you have logged in at least once before running this script.');
  } else {
    console.log(`\n🎉 Successfully promoted to Admin!\nName: ${user.name || 'Not set'}\nPhone: ${user.phone}\nRole: ${user.role}`);
  }

  mongoose.disconnect();
}

promote().catch(err => {
  console.error('Error:', err);
  mongoose.disconnect();
});
