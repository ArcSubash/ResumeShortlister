/**
 * AI Controller
 * 
 * Handles all bonus AI features: interview questions, cover letter,
 * best job role, keyword density, skill gaps, career suggestions, resume tips.
 */

import Resume from '../models/Resume.js';
import Job from '../models/Job.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse, errorResponse } from '../utils/helpers.js';
import {
  generateInterviewQuestions,
  generateCoverLetter,
  suggestBestJobRole,
  analyzeKeywordDensity,
  analyzeSkillGaps,
  generateCareerSuggestions,
  generateResumeTips,
  generateStrengthRadar
} from '../services/geminiService.js';

/**
 * POST /api/ai/interview-questions
 * Generate interview questions for a candidate based on resume and job
 */
export const getInterviewQuestions = asyncHandler(async (req, res) => {
  const { resumeId, jobId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  let jobDescription = req.body.jobDescription || '';
  if (jobId) {
    const job = await Job.findById(jobId);
    if (job) jobDescription = job.description;
  }

  if (!jobDescription) {
    return errorResponse(res, 'Job description is required', 400);
  }

  const questions = await generateInterviewQuestions(resume.extractedText, jobDescription);
  return successResponse(res, questions, 'Interview questions generated');
});

/**
 * POST /api/ai/cover-letter
 * Generate a cover letter for a candidate
 */
export const getCoverLetter = asyncHandler(async (req, res) => {
  const { resumeId, jobId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const job = await Job.findById(jobId);
  if (!job) return errorResponse(res, 'Job not found', 404);

  const coverLetter = await generateCoverLetter(resume.toObject(), job.toObject());
  return successResponse(res, coverLetter, 'Cover letter generated');
});

/**
 * POST /api/ai/best-job-role
 * Suggest the best job role for a candidate
 */
export const getBestJobRole = asyncHandler(async (req, res) => {
  const { resumeId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const suggestion = await suggestBestJobRole(resume.extractedText);
  return successResponse(res, suggestion, 'Best job role suggested');
});

/**
 * POST /api/ai/keyword-density
 * Analyze keyword density in a resume
 */
export const getKeywordDensity = asyncHandler(async (req, res) => {
  const { resumeId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const density = await analyzeKeywordDensity(resume.extractedText);
  return successResponse(res, density, 'Keyword density analyzed');
});

/**
 * POST /api/ai/skill-gaps
 * Analyze skill gaps between resume and job description
 */
export const getSkillGaps = asyncHandler(async (req, res) => {
  const { resumeId, jobId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  let jobDescription = req.body.jobDescription || '';
  if (jobId) {
    const job = await Job.findById(jobId);
    if (job) jobDescription = job.description;
  }

  if (!jobDescription) {
    return errorResponse(res, 'Job description is required', 400);
  }

  const gaps = await analyzeSkillGaps(resume.extractedText, jobDescription);
  return successResponse(res, gaps, 'Skill gap analysis complete');
});

/**
 * POST /api/ai/career-suggestions
 * Generate career growth suggestions
 */
export const getCareerSuggestions = asyncHandler(async (req, res) => {
  const { resumeId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const suggestions = await generateCareerSuggestions(resume.extractedText);
  return successResponse(res, suggestions, 'Career suggestions generated');
});

/**
 * POST /api/ai/resume-tips
 * Generate resume improvement tips
 */
export const getResumeTips = asyncHandler(async (req, res) => {
  const { resumeId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const tips = await generateResumeTips(resume.extractedText);
  return successResponse(res, tips, 'Resume improvement tips generated');
});

/**
 * POST /api/ai/strength-radar
 * Generate strength radar data for visualization
 */
export const getStrengthRadar = asyncHandler(async (req, res) => {
  const { resumeId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) return errorResponse(res, 'Resume not found', 404);

  const radar = await generateStrengthRadar(resume.extractedText);
  return successResponse(res, radar, 'Strength radar generated');
});
