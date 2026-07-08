/**
 * Analytics Routes
 */

import express from 'express';
import { getDashboardStats, getAnalyticsCharts } from '../controllers/analyticsController.js';

const router = express.Router();

// GET /api/analytics/dashboard — Dashboard overview stats
router.get('/dashboard', getDashboardStats);

// GET /api/analytics/charts — Detailed chart data
router.get('/charts', getAnalyticsCharts);

export default router;
