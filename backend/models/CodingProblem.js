const mongoose = require('mongoose');

const codingProblemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  examples: [{ input: String, output: String }],
  testCases: [{ input: String, output: String }],
  starterCode: {
    cpp: String,
    java: String,
    python: String
  },
  wrapperCode: {
    cpp: String,
    java: String,
    python: String
  }
});

module.exports = mongoose.model('CodingProblem', codingProblemSchema);
