/**
 * Job Routes
 */

import express from 'express';
import { uploadJD as uploadJDMiddleware, handleUploadError } from '../middleware/upload.js';
import {
  createJob,
  uploadJD,
  getAllJobs,
  getJobById,
  deleteJob,
  matchResumes
} from '../controllers/jobController.js';

const router = express.Router();

// POST /api/jobs — Create job from text
router.post('/', createJob);

// POST /api/jobs/upload-jd — Upload JD as PDF/DOCX
router.post('/upload-jd', uploadJDMiddleware, handleUploadError, uploadJD);

// GET /api/jobs — List all jobs
router.get('/', getAllJobs);

// GET /api/jobs/:id — Get single job
router.get('/:id', getJobById);

// DELETE /api/jobs/:id — Delete job
router.delete('/:id', deleteJob);

// POST /api/jobs/:id/match — Match all resumes against this job
router.post('/:id/match', matchResumes);

export default router;
