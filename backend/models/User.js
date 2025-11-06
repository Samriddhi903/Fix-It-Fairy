const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  stars: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  hintsUsed: { type: Number, default: 0 },
  testsTaken: { type: Number, default: 0 },
  currentQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }],
  quizHistory: [{
    score: Number,
    date: { type: Date, default: Date.now },
    difficulty: String
  }],
  // NEW fields for coding challenges:
  codingDifficulty: { type: String, enum: ['easy','medium','hard'], default: 'easy' },
  currentCodingProblem: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem' },
  solvedCodingProblems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem' }],
  lastRunCodeResult: {
    passed: Boolean,
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem' },
    timestamp: Date
  },
  
  // PATENT-WORTHY ADDITIONS: Cognitive Model & Adaptive Learning
  cognitiveProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'CognitiveProfile' },
  currentSessionId: { type: String },
  adaptiveSandboxEnabled: { type: Boolean, default: true },
  
  // Telemetry tracking
  totalSubmissions: { type: Number, default: 0 },
  totalExecutions: { type: Number, default: 0 },
  averageExecutionTime: { type: Number, default: 0 },
  sandboxViolations: { type: Number, default: 0 },
  
  // Learning analytics
  learningStreak: { type: Number, default: 0 },
  lastActiveDate: { type: Date },
  preferredHintStyle: { type: String, enum: ['conceptual', 'algorithmic', 'implementation', 'visual'], default: 'conceptual' }
});

module.exports = mongoose.model('User', userSchema);
