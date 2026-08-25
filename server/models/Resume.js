/**
 * Resume Model
 * 
 * Stores parsed resume data, AI analysis results, and job matching scores.
 * This is the core data model for the entire application.
 */

import mongoose from '../utils/mockMongoose.js';

const resumeSchema = new mongoose.Schema({
  // ─── File Info ──────────────────────────────────────────
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    default: 0
  },
  mimeType: {
    type: String,
    default: ''
  },

  // ─── Extracted Candidate Info ───────────────────────────
  candidateName: {
    type: String,
    default: 'Unknown Candidate',
    trim: true
  },
  email: {
    type: String,
    default: '',
    trim: true
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },

  // ─── Raw Extracted Text ─────────────────────────────────
  extractedText: {
    type: String,
    default: ''
  },

  // ─── Skills (Categorized) ──────────────────────────────
  skills: {
    programming: [{ type: String, trim: true }],
    frameworks: [{ type: String, trim: true }],
    databases: [{ type: String, trim: true }],
    tools: [{ type: String, trim: true }],
    softSkills: [{ type: String, trim: true }]
  },

  // ─── Education ─────────────────────────────────────────
  education: [{
    degree: { type: String, default: '' },
    institution: { type: String, default: '' },
    year: { type: String, default: '' },
    gpa: { type: String, default: '' }
  }],

  // ─── Projects ──────────────────────────────────────────
  projects: [{
    name: { type: String, default: '' },
    description: { type: String, default: '' },
    technologies: [{ type: String }]
  }],

  // ─── Experience ────────────────────────────────────────
  experience: [{
    title: { type: String, default: '' },
    company: { type: String, default: '' },
    duration: { type: String, default: '' },
    description: { type: String, default: '' }
  }],

  // ─── Certifications ───────────────────────────────────
  certifications: [{ type: String, trim: true }],

  // ─── Achievements ─────────────────────────────────────
  achievements: [{ type: String, trim: true }],

  // ─── AI Scores ─────────────────────────────────────────
  aiScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  atsScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  grammarScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  formattingScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  readabilityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // ─── AI Analysis ──────────────────────────────────────
  aiSummary: {
    type: String,
    default: ''
  },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  missingSections: [{ type: String }],
  suggestions: [{ type: String }],
  recommendations: {
    type: String,
    default: ''
  },

  // ─── Job Matching ─────────────────────────────────────
  jobMatch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    default: null
  },
  matchScores: {
    overall: { type: Number, default: 0 },
    skill: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    keyword: { type: Number, default: 0 }
  },
  matchedSkills: [{ type: String }],
  missingSkills: [{ type: String }],
  matchRecommendation: {
    type: String,
    enum: ['Excellent Match', 'Strong Match', 'Average Match', 'Weak Match', ''],
    default: ''
  }
}, {
  timestamps: true
});

// Text index for search
resumeSchema.index({
  candidateName: 'text',
  email: 'text',
  extractedText: 'text',
  'skills.programming': 'text',
  'skills.frameworks': 'text'
});

// Index for sorting and filtering
resumeSchema.index({ aiScore: -1 });
resumeSchema.index({ createdAt: -1 });
resumeSchema.index({ 'matchScores.overall': -1 });

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
