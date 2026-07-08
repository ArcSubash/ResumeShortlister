/**
 * Resume Controller
 * 
 * Handles resume upload, parsing, AI analysis, listing, and deletion.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Resume from '../models/Resume.js';
import { parseFile } from '../services/fileParser.js';
import { analyzeResume } from '../services/geminiService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse, errorResponse, buildResumeFilter, buildSortOption } from '../utils/helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * POST /api/resumes/upload
 * Upload and analyze multiple resumes
 */
export const uploadAndAnalyzeResumes = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return errorResponse(res, 'No files uploaded', 400);
  }

  const results = [];
  const errors = [];

  let count = 0;
  for (const file of req.files) {
    try {
      // Add a 2-second delay between sequential calls (except the first one) to prevent OpenRouter free rate limits
      if (count > 0) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      count++;

      // Read file buffer for parsing
      const filePath = path.join(__dirname, '..', 'uploads', file.filename);
      const buffer = fs.readFileSync(filePath);

      // Extract text from PDF/DOCX
      const extractedText = await parseFile(buffer, file.mimetype, file.originalname);

      if (!extractedText || extractedText.trim().length < 50) {
        errors.push({ file: file.originalname, error: 'Could not extract enough text from this file' });
        continue;
      }

      // AI analysis via OpenRouter
      const analysis = await analyzeResume(extractedText);

      // Create resume document
      const resume = new Resume({
        filename: file.filename,
        originalName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        extractedText,
        candidateName: analysis.candidateName || 'Unknown Candidate',
        email: analysis.email || '',
        phone: analysis.phone || '',
        skills: analysis.skills || {},
        education: analysis.education || [],
        projects: analysis.projects || [],
        experience: analysis.experience || [],
        certifications: analysis.certifications || [],
        achievements: analysis.achievements || [],
        aiScore: analysis.aiScore || 0,
        atsScore: analysis.atsScore || 0,
        grammarScore: analysis.grammarScore || 0,
        formattingScore: analysis.formattingScore || 0,
        readabilityScore: analysis.readabilityScore || 0,
        aiSummary: analysis.aiSummary || '',
        strengths: analysis.strengths || [],
        weaknesses: analysis.weaknesses || [],
        missingSections: analysis.missingSections || [],
        suggestions: analysis.suggestions || [],
        recommendations: analysis.recommendations || ''
      });

      await resume.save();
      results.push(resume);

    } catch (error) {
      console.error(`Error processing ${file.originalname}:`, error.message);
      errors.push({ file: file.originalname, error: error.message });
    }
  }

  return successResponse(res, {
    uploaded: results.length,
    failed: errors.length,
    resumes: results,
    errors
  }, `${results.length} resume(s) uploaded and analyzed successfully`, 201);
});

/**
 * GET /api/resumes
 * Get all resumes with search, filter, sort, and pagination
 */
export const getAllResumes = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = buildResumeFilter(req.query);
  const sort = buildSortOption(req.query.sortBy, req.query.sortOrder);

  const [resumes, total] = await Promise.all([
    Resume.find(filter)
      .select('-extractedText')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Resume.countDocuments(filter)
  ]);

  return successResponse(res, {
    resumes,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

/**
 * GET /api/resumes/:id
 * Get a single resume by ID
 */
export const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id).populate('jobMatch');

  if (!resume) {
    return errorResponse(res, 'Resume not found', 404);
  }

  return successResponse(res, resume);
});

/**
 * DELETE /api/resumes/:id
 * Delete a resume and its file
 */
export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);

  if (!resume) {
    return errorResponse(res, 'Resume not found', 404);
  }

  // Delete the physical file
  const filePath = path.join(__dirname, '..', 'uploads', resume.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await Resume.findByIdAndDelete(req.params.id);

  return successResponse(res, null, 'Resume deleted successfully');
});

/**
 * GET /api/resumes/:id/download
 * Download the original resume file
 */
export const downloadResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);

  if (!resume) {
    return errorResponse(res, 'Resume not found', 404);
  }

  const filePath = path.join(__dirname, '..', 'uploads', resume.filename);

  if (!fs.existsSync(filePath)) {
    return errorResponse(res, 'File not found on server', 404);
  }

  res.download(filePath, resume.originalName);
});
