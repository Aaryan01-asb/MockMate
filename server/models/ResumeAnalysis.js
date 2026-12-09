const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  targetRole: { type: String, default: '' },
  atsScore: { type: Number, required: true },
  verdict: { type: String, default: '' },
  summary: { type: String, default: '' },
  strengths: { type: [String], default: [] },
  improvements: { type: [String], default: [] },
  missingKeywords: { type: [String], default: [] },
  questions: { type: [mongoose.Schema.Types.Mixed], default: [] },
  improvementReport: { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
