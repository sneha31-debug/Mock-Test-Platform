/**
 * seed.js - Run once to seed the MongoDB Topic collection from the hardcoded list.
 * Run with: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Topic = require('./src/models/Topic');

const DEFAULT_TOPICS = [
  { topicId: 'gk', name: 'General Knowledge', icon: '🌍', color: '#6C63FF', description: 'Test your general knowledge across a wide range of subjects.' },
  { topicId: 'science', name: 'Science and Nature', icon: '🔬', color: '#22C55E', description: 'Questions on biology, chemistry, physics, and nature.' },
  { topicId: 'math', name: 'Mathematics', icon: '📐', color: '#F59E0B', description: 'Arithmetic, algebra, geometry, and more.' },
  { topicId: 'history', name: 'History', icon: '🏛️', color: '#8B5CF6', description: 'Ancient to modern world and Indian history.' },
  { topicId: 'tech', name: 'Technology', icon: '💻', color: '#3B82F6', description: 'Computers, internet, gadgets, and emerging tech.' },
  { topicId: 'english', name: 'English Language', icon: '📚', color: '#EC4899', description: 'Grammar, vocabulary, comprehension, and literature.' },
  { topicId: 'geo', name: 'Geography', icon: '🗺️', color: '#14B8A6', description: 'Countries, capitals, rivers, mountains, and maps.' },
  { topicId: 'current', name: 'Current Affairs', icon: '📰', color: '#EF4444', description: 'Latest news, events, and happenings around the world.' },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mock-test');
  console.log('✅ MongoDB Connected');

  for (const topic of DEFAULT_TOPICS) {
    const existing = await Topic.findOne({ topicId: topic.topicId });
    if (!existing) {
      await Topic.create(topic);
      console.log(`✅ Seeded: ${topic.name}`);
    } else {
      console.log(`⚠️  Already exists: ${topic.name}`);
    }
  }

  console.log('\n🎉 All topics ready!');
  mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed error:', err);
  mongoose.disconnect();
});
