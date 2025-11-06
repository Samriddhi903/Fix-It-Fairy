const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fixitfairy', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/problems', require('./routes/problems').router);
app.use('/api/coding-problems', require('./routes/codingProblems'));
app.use('/api/execute', require('./routes/execute'));

// PATENT-WORTHY: Adaptive Learning Routes
app.use('/api/adaptive', require('./routes/adaptive'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Loaded OpenAI API Key:", !!process.env.OPENAI_API_KEY);
});
