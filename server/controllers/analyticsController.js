/**
 * Analytics Controller
 * 
 * Provides dashboard statistics and chart data.
 */

import Resume from '../models/Resume.js';
import Job from '../models/Job.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse } from '../utils/helpers.js';

/**
 * GET /api/analytics/dashboard
 * Dashboard overview stats
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalResumes,
    totalJobs,
    avgScoreResult,
    bestCandidate,
    recentUploads,
    matchDistribution
  ] = await Promise.all([
    Resume.countDocuments(),
    Job.countDocuments(),
    Resume.aggregate([{ $group: { _id: null, avgScore: { $avg: '$aiScore' } } }]),
    Resume.findOne().sort({ aiScore: -1 }).select('candidateName aiScore email').lean(),
    Resume.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('candidateName aiScore originalName createdAt email')
      .lean(),
    Resume.aggregate([
      { $group: { _id: '$matchRecommendation', count: { $sum: 1 } } }
    ])
  ]);

  const avgScore = avgScoreResult.length > 0 ? Math.round(avgScoreResult[0].avgScore) : 0;

  return successResponse(res, {
    totalResumes,
    totalJobs,
    avgScore,
    bestCandidate,
    recentUploads,
    matchDistribution: matchDistribution.filter(m => m._id)
  });
});

/**
 * GET /api/analytics/charts
 * Detailed chart data for analytics page
 */
export const getAnalyticsCharts = asyncHandler(async (req, res) => {
  const [
    topSkills,
    experienceDistribution,
    educationDistribution,
    scoreDistribution,
    uploadTrend,
    topCandidates,
    technologyCount
  ] = await Promise.all([
    // Top skills across all resumes
    Resume.aggregate([
      { $project: {
        allSkills: {
          $concatArrays: [
            { $ifNull: ['$skills.programming', []] },
            { $ifNull: ['$skills.frameworks', []] },
            { $ifNull: ['$skills.databases', []] },
            { $ifNull: ['$skills.tools', []] }
          ]
        }
      }},
      { $unwind: '$allSkills' },
      { $group: { _id: '$allSkills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 }
    ]),

    // Experience distribution
    Resume.aggregate([
      { $project: { expCount: { $size: { $ifNull: ['$experience', []] } } } },
      { $bucket: {
        groupBy: '$expCount',
        boundaries: [0, 1, 2, 3, 5, 10],
        default: '5+',
        output: { count: { $sum: 1 } }
      }}
    ]),

    // Education distribution
    Resume.aggregate([
      { $unwind: { path: '$education', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$education.degree', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]),

    // Score distribution (buckets)
    Resume.aggregate([
      { $bucket: {
        groupBy: '$aiScore',
        boundaries: [0, 20, 40, 60, 80, 101],
        default: 'Other',
        output: { count: { $sum: 1 } }
      }}
    ]),

    // Upload trend (last 30 days, grouped by date)
    Resume.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]),

    // Top candidates by AI score
    Resume.find()
      .sort({ aiScore: -1 })
      .limit(10)
      .select('candidateName aiScore atsScore matchScores.overall matchRecommendation')
      .lean(),

    // Most common technologies
    Resume.aggregate([
      { $project: {
        techs: {
          $concatArrays: [
            { $ifNull: ['$skills.programming', []] },
            { $ifNull: ['$skills.frameworks', []] },
            { $ifNull: ['$skills.databases', []] }
          ]
        }
      }},
      { $unwind: '$techs' },
      { $group: { _id: '$techs', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ])
  ]);

  return successResponse(res, {
    topSkills,
    experienceDistribution,
    educationDistribution,
    scoreDistribution,
    uploadTrend,
    topCandidates,
    technologyCount
  });
});
