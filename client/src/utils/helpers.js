/**
 * Frontend Utility Helpers
 */

/**
 * Get color class for match recommendation
 */
export const getRecommendationColor = (rec) => {
  const colors = {
    'Excellent Match': 'text-emerald-500',
    'Strong Match': 'text-blue-500',
    'Average Match': 'text-amber-500',
    'Weak Match': 'text-red-500'
  };
  return colors[rec] || 'text-gray-500';
};

/**
 * Get background color class for match recommendation badge
 */
export const getRecommendationBg = (rec) => {
  const colors = {
    'Excellent Match': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    'Strong Match': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Average Match': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    'Weak Match': 'bg-red-500/10 text-red-500 border-red-500/20'
  };
  return colors[rec] || 'bg-gray-500/10 text-gray-500 border-gray-500/20';
};

/**
 * Get color for score value
 */
export const getScoreColor = (score) => {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#0ea5e9';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
};

/**
 * Get text color class for score
 */
export const getScoreTextColor = (score) => {
  if (score >= 80) return 'text-emerald-500';
  if (score >= 60) return 'text-blue-500';
  if (score >= 40) return 'text-amber-500';
  return 'text-red-500';
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};

/**
 * Format date relative to now
 */
export const formatRelativeDate = (date) => {
  const now = new Date();
  const d = new Date(date);
  const diff = Math.floor((now - d) / 1000);

  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
};

/**
 * Flatten skills object to array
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
 * Truncate text
 */
export const truncate = (text, length = 100) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

/**
 * Chart.js default options for dark/light mode
 */
export const getChartOptions = (isDark) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: isDark ? '#94a3b8' : '#475569',
        font: { family: 'Inter', size: 12 }
      }
    }
  },
  scales: {
    x: {
      ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { family: 'Inter' } },
      grid: { color: isDark ? 'rgba(51,65,85,0.3)' : 'rgba(226,232,240,0.5)' }
    },
    y: {
      ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { family: 'Inter' } },
      grid: { color: isDark ? 'rgba(51,65,85,0.3)' : 'rgba(226,232,240,0.5)' }
    }
  }
});
