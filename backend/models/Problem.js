const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  difficulty: { type: String, required: true },
  description: { type: String, required: true },
  topic: { type: String },
  url: { type: String },
  options: [{ type: String }],
  answer: { type: String },
});

module.exports = mongoose.model('Problem', problemSchema);
