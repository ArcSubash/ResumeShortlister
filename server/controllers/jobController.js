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
import { matchMultipleResumesToJob } from '../services/geminiService.js';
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

  try {
    // Match all resumes in a single bulk AI request
    const bulkMatchData = await matchMultipleResumesToJob(resumes, job.description, job.requiredSkills);
    const resultsArray = bulkMatchData.results || [];

    // Save matches to MongoDB
    for (const result of resultsArray) {
      try {
        const resume = resumes.find(r => r._id.toString() === result.resumeId);
        if (!resume) continue;

        resume.jobMatch = job._id;
        resume.matchScores = result.matchScores || {};
        resume.matchedSkills = result.matchedSkills || [];
        resume.missingSkills = result.missingSkills || [];
        resume.matchRecommendation = result.matchRecommendation || 'Weak Match';

        await resume.save();

        matchResults.push({
          resumeId: resume._id,
          candidateName: resume.candidateName,
          matchScores: resume.matchScores,
          matchRecommendation: resume.matchRecommendation,
          matchedSkills: resume.matchedSkills,
          missingSkills: resume.missingSkills
        });
      } catch (saveError) {
        console.error(`Error saving match for resume ID ${result.resumeId}:`, saveError.message);
      }
    }

    // Add any resumes that the AI missed in the response array as errors or with default scores
    const matchedIds = matchResults.map(r => r.resumeId.toString());
    const unmatchedResumes = resumes.filter(r => !matchedIds.includes(r._id.toString()));
    for (const resume of unmatchedResumes) {
      errors.push({ candidate: resume.candidateName, error: 'AI did not return match data for this candidate in bulk response.' });
    }

  } catch (aiError) {
    console.error('Bulk matching failed:', aiError.message);
    return errorResponse(res, `Matching failed: ${aiError.message}`, 500);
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
