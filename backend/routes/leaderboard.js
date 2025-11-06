const express = require('express');
const User = require('../models/User');

const router = express.Router();

// Get Leaderboard with filters
router.get('/', async (req, res) => {
  try {
    const { filter = 'all-time' } = req.query;
    let match = {};
    if (filter === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      match = { 'quizHistory.date': { $gte: weekAgo } };
    } else if (filter === 'monthly') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      match = { 'quizHistory.date': { $gte: monthAgo } };
    }
    const users = await User.aggregate([
      { $match: match },
      { $sort: { stars: -1 } },
      { $limit: 10 },
      { $project: { name: 1, stars: 1 } }
    ]);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
