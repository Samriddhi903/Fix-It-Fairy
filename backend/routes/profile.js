const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

const JWT_SECRET = 'fixitfairysecretkey';

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Access denied' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Get Profile
router.get('/:userId', verifyToken, async (req, res) => {
  try {
    let user = await User.findById(req.params.userId).select('name email stars level hintsUsed testsTaken quizHistory');
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Calculate level based on stars (assuming 100 stars per level)
    const newLevel = Math.floor(user.stars / 100) + 1;
    if (newLevel > user.level) {
      user.level = newLevel;
      await user.save();
      // Fetch updated user to ensure data consistency
      user = await User.findById(req.params.userId).select('name email stars level hintsUsed testsTaken quizHistory');
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile (stars, testsTaken, quizHistory)
router.put('/:userId', verifyToken, async (req, res) => {
  try {
    const { stars, testsTaken, quizHistory } = req.body;
    const update = {};
    if (stars !== undefined) update.$inc = { ...update.$inc, stars };
    if (testsTaken !== undefined) update.$inc = { ...update.$inc, testsTaken };
    if (quizHistory) update.$push = { quizHistory };

    let user = await User.findByIdAndUpdate(req.params.userId, update, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Calculate level based on stars (assuming 100 stars per level)
    const newLevel = Math.floor(user.stars / 100) + 1;
    if (newLevel > user.level) {
      user.level = newLevel;
      await user.save();
    }

    res.json({ name: user.name, stars: user.stars, level: user.level, hintsUsed: user.hintsUsed, testsTaken: user.testsTaken, quizHistory: user.quizHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
