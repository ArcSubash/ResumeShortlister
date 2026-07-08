/**
 * Resume Routes
 */

import express from 'express';
import { uploadResumes, handleUploadError } from '../middleware/upload.js';
import {
  uploadAndAnalyzeResumes,
  getAllResumes,
  getResumeById,
  deleteResume,
  downloadResume
} from '../controllers/resumeController.js';

const router = express.Router();

// POST /api/resumes/upload — Upload and analyze resumes
router.post('/upload', uploadResumes, handleUploadError, uploadAndAnalyzeResumes);

// GET /api/resumes — List all resumes (with search/filter/sort/pagination)
router.get('/', getAllResumes);

// GET /api/resumes/:id — Get single resume
router.get('/:id', getResumeById);

// DELETE /api/resumes/:id — Delete resume
router.delete('/:id', deleteResume);

// GET /api/resumes/:id/download — Download original file
router.get('/:id/download', downloadResume);

export default router;
