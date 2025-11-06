const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Mistral } = require('@mistralai/mistralai');
const jwt = require('jsonwebtoken');

const router = express.Router();

const JWT_SECRET = 'fixitfairysecretkey';

// Initialize AI clients
const genAI = process.env.GOOGLE_API_KEY ? new GoogleGenerativeAI(process.env.GOOGLE_API_KEY) : null;
const mistral = process.env.MISTRAL_API_KEY ? new Mistral({ apiKey: process.env.MISTRAL_API_KEY }) : null;

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ error: 'Access denied' });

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

// AI Hint endpoint
router.post('/hint', verifyToken, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code?.trim()) return res.status(400).json({ error: 'Please provide some code' });

    const prompt = `You are a DSA tutor. Give a small hint (not the solution) to help fix logic errors or improve the code:\n\n${code}`;
    let hint;

    // 1️⃣ Try Ollama Gemma
    try {
      const ollamaResponse = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemma',
          prompt: prompt,
          stream: false,
        }),
      });
      if (ollamaResponse.ok) {
        const data = await ollamaResponse.json();
        hint = data.response?.trim();
      }
    } catch (ollamaError) {
      console.error('Ollama Error:', ollamaError.message);
    }

    // 2️⃣ Try Gemini if Ollama fails
    if (!hint && genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const geminiResponse = await model.generateContent(prompt);
        const textFn = geminiResponse?.response?.text;
        hint = typeof textFn === 'function' ? textFn.call(geminiResponse.response) : textFn;
        hint = hint?.trim();
      } catch (geminiError) {
        console.error('Gemini Error:', geminiError.message);
      }
    }

    // 3️⃣ Try Mistral if both fail
    if (!hint && mistral) {
      try {
        const mistralResponse = await mistral.chat.complete({
          model: 'mistral-small', // Replace with the model you have access to
          messages: [{ role: 'user', content: prompt }],
        });
        hint = mistralResponse.choices[0].message.content.trim();
      } catch (mistralError) {
        console.error('Mistral Error:', mistralError.message);
      }
    }

    if (!hint) return res.status(503).json({ error: 'AI providers are temporarily unavailable. Please try again later.' });

    // Increment hintsUsed for the user
    try {
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user.id, { $inc: { hintsUsed: 1 } });
    } catch (_) { /* non-blocking */ }

    res.json({ hint });

  } catch (error) {
    console.error('Hint Endpoint Error:', error);
    res.status(500).json({ error: 'Failed to get hint due to an unexpected error.' });
  }
});

module.exports = router;
