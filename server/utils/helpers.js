/**
 * Shared Utility Functions
 * 
 * Common helpers used across the backend.
 */

/**
 * Format a success response
 */
export const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Format an error response
 */
export const errorResponse = (res, message = 'Error', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    error: message
  });
};

/**
 * Calculate total years of experience from experience entries
 */
export const calculateTotalExperience = (experiences) => {
  if (!experiences || !Array.isArray(experiences) || experiences.length === 0) {
    return '0';
  }

  let totalMonths = 0;

  experiences.forEach(exp => {
    const duration = exp.duration || '';
    // Try to extract years/months from common patterns
    const yearMatch = duration.match(/(\d+)\s*(?:year|yr)/i);
    const monthMatch = duration.match(/(\d+)\s*(?:month|mo)/i);

    if (yearMatch) totalMonths += parseInt(yearMatch[1]) * 12;
    if (monthMatch) totalMonths += parseInt(monthMatch[1]);

    // If no match but has a date range, try to calculate
    if (!yearMatch && !monthMatch) {
      const dateRange = duration.match(/(\d{4})\s*[-–]\s*(\d{4}|present|current)/i);
      if (dateRange) {
        const start = parseInt(dateRange[1]);
        const end = dateRange[2].toLowerCase() === 'present' || dateRange[2].toLowerCase() === 'current'
          ? new Date().getFullYear()
          : parseInt(dateRange[2]);
        totalMonths += (end - start) * 12;
      }
    }
  });

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0 && months === 0) return 'N/A';
  if (years === 0) return `${months} months`;
  if (months === 0) return `${years} years`;
  return `${years} years ${months} months`;
};

/**
 * Get all unique skills as a flat array
 */
export const flattenSkills = (skills) => {
  if (!skills) return [];
  return [
    ...(skills.programming || []),
    ...(skills.frameworks || []),
    ...(skills.databases || []),
    ...(skills.tools || []),
    ...(skills.softSkills || [])
  ].filter(Boolean);
};

/**
 * Build a MongoDB filter query from request query params
 */
export const buildResumeFilter = (query) => {
  const filter = {};

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.minScore) {
    filter.aiScore = { ...filter.aiScore, $gte: parseInt(query.minScore) };
  }

  if (query.maxScore) {
    filter.aiScore = { ...filter.aiScore, $lte: parseInt(query.maxScore) };
  }

  if (query.skill) {
    const skillRegex = new RegExp(query.skill, 'i');
    filter.$or = [
      { 'skills.programming': skillRegex },
      { 'skills.frameworks': skillRegex },
      { 'skills.databases': skillRegex },
      { 'skills.tools': skillRegex }
    ];
  }

  if (query.education) {
    filter['education.degree'] = new RegExp(query.education, 'i');
  }

  if (query.matchRecommendation) {
    filter.matchRecommendation = query.matchRecommendation;
  }

  return filter;
};

/**
 * Parse sort parameter from query string
 */
export const buildSortOption = (sortBy, sortOrder = 'desc') => {
  const order = sortOrder === 'asc' ? 1 : -1;
  const sortFields = {
    score: { aiScore: order },
    name: { candidateName: order },
    date: { createdAt: order },
    match: { 'matchScores.overall': order },
    experience: { createdAt: order } // fallback
  };

  return sortFields[sortBy] || { createdAt: -1 };
};
