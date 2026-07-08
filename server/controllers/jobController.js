/**
 * Job Controller
 * 
 * Handles job creation, listing, and AI resume matching.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Job from '../models/Job.js';
import Resume from '../models/Resume.js';
import { parseFile } from '../services/fileParser.js';
import { matchResumeToJob } from '../services/geminiService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse, errorResponse } from '../utils/helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * POST /api/jobs
 * Create a new job from text input
 */
export const createJob = asyncHandler(async (req, res) => {
  const { title, company, description, requiredSkills, experience, location, salary } = req.body;

  if (!title || !description) {
    return errorResponse(res, 'Job title and description are required', 400);
  }

  const job = new Job({
    title,
    company: company || '',
    description,
    requiredSkills: requiredSkills || [],
    experience: experience || '',
    location: location || '',
    salary: salary || ''
  });

  await job.save();
  return successResponse(res, job, 'Job created successfully', 201);
});

/**
 * POST /api/jobs/upload-jd
 * Upload a JD as PDF/DOCX and extract text
 */
export const uploadJD = asyncHandler(async (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'No file uploaded', 400);
  }

  const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
  const buffer = fs.readFileSync(filePath);
  const extractedText = await parseFile(buffer, req.file.mimetype, req.file.originalname);

  // Clean up the uploaded JD file (we only need the text)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  return successResponse(res, {
    extractedText,
    filename: req.file.originalname
  }, 'Job description extracted successfully');
});

/**
 * GET /api/jobs
 * Get all jobs
 */
export const getAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 }).lean();
  return successResponse(res, jobs);
});

/**
 * GET /api/jobs/:id
 * Get a single job by ID
 */
export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return errorResponse(res, 'Job not found', 404);
  }

  return successResponse(res, job);
});

/**
 * DELETE /api/jobs/:id
 * Delete a job
 */
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return errorResponse(res, 'Job not found', 404);
  }

  // Reset match data for resumes linked to this job
  await Resume.updateMany(
    { jobMatch: job._id },
    {
      $set: {
        jobMatch: null,
        matchScores: { overall: 0, skill: 0, experience: 0, education: 0, keyword: 0 },
        matchedSkills: [],
        missingSkills: [],
        matchRecommendation: ''
      }
    }
  );

  await Job.findByIdAndDelete(req.params.id);
  return successResponse(res, null, 'Job deleted successfully');
});

/**
 * POST /api/jobs/:id/match
 * Match all resumes against a specific job description
 */
export const matchResumes = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return errorResponse(res, 'Job not found', 404);
  }

  const resumes = await Resume.find();

  if (resumes.length === 0) {
    return errorResponse(res, 'No resumes found to match', 404);
  }

  const matchResults = [];
  const errors = [];

  for (const resume of resumes) {
    try {
      const matchData = await matchResumeToJob(
        resume.extractedText,
        job.description,
        job.requiredSkills
      );

      // Update resume with match data
      resume.jobMatch = job._id;
      resume.matchScores = matchData.matchScores || {};
      resume.matchedSkills = matchData.matchedSkills || [];
      resume.missingSkills = matchData.missingSkills || [];
      resume.matchRecommendation = matchData.matchRecommendation || 'Weak Match';

      await resume.save();

      matchResults.push({
        resumeId: resume._id,
        candidateName: resume.candidateName,
        matchScores: resume.matchScores,
        matchRecommendation: resume.matchRecommendation,
        matchedSkills: resume.matchedSkills,
        missingSkills: resume.missingSkills
      });

    } catch (error) {
      console.error(`Error matching ${resume.candidateName}:`, error.message);
      errors.push({ candidate: resume.candidateName, error: error.message });
    }
  }

  // Sort by overall match score descending
  matchResults.sort((a, b) => (b.matchScores?.overall || 0) - (a.matchScores?.overall || 0));

  return successResponse(res, {
    jobTitle: job.title,
    totalMatched: matchResults.length,
    totalErrors: errors.length,
    results: matchResults,
    errors
  }, `Matched ${matchResults.length} resumes against "${job.title}"`);
});
