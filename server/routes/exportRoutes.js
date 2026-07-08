/**
 * Export Routes
 */

import express from 'express';
import { exportResumePDF, exportCSV, exportExcel } from '../controllers/exportController.js';

const router = express.Router();

// GET /api/export/pdf/:id — PDF report for a single resume
router.get('/pdf/:id', exportResumePDF);

// GET /api/export/csv — CSV export of all resumes
router.get('/csv', exportCSV);

// GET /api/export/excel — Excel export of all resumes
router.get('/excel', exportExcel);

export default router;
