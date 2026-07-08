/**
 * AI Feature Routes
 */

import express from 'express';
import {
  getInterviewQuestions,
  getCoverLetter,
  getBestJobRole,
  getKeywordDensity,
  getSkillGaps,
  getCareerSuggestions,
  getResumeTips,
  getStrengthRadar
} from '../controllers/aiController.js';

const router = express.Router();

// POST /api/ai/interview-questions
router.post('/interview-questions', getInterviewQuestions);

// POST /api/ai/cover-letter
router.post('/cover-letter', getCoverLetter);

// POST /api/ai/best-job-role
router.post('/best-job-role', getBestJobRole);

// POST /api/ai/keyword-density
router.post('/keyword-density', getKeywordDensity);

// POST /api/ai/skill-gaps
router.post('/skill-gaps', getSkillGaps);

// POST /api/ai/career-suggestions
router.post('/career-suggestions', getCareerSuggestions);

// POST /api/ai/resume-tips
router.post('/resume-tips', getResumeTips);

// POST /api/ai/strength-radar
router.post('/strength-radar', getStrengthRadar);

export default router;
