const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  topicId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  icon: { type: String, default: '📚' },
  color: { type: String, default: '#6C63FF' },
  description: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Topic', topicSchema);
