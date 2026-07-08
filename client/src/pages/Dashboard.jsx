/**
 * Dashboard Page
 * 
 * Stats cards, charts, and recent uploads overview.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, TrendingUp, Crown, Clock, Users, ArrowUpRight
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { getDashboardStats, getAnalyticsCharts } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { getScoreColor, formatRelativeDate, getRecommendationBg, flattenSkills } from '../utils/helpers';
import StatsCard from '../components/ui/StatsCard';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Dashboard = () => {
  const { isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, chartsRes] = await Promise.all([
          getDashboardStats(),
          getAnalyticsCharts()
        ]);
        setStats(statsRes.data);
        setCharts(chartsRes.data);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonLoader type="chart" />
          <SkeletonLoader type="chart" />
        </div>
        <SkeletonLoader type="table" count={5} />
      </div>
    );
  }

  if (!stats || stats.totalResumes === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No resumes yet"
        description="Upload your first batch of resumes to see AI-powered analytics and candidate insights here."
        action="Upload Resumes"
        onAction={() => window.location.href = '/upload'}
      />
    );
  }

  // Chart data for top skills
  const topSkillsData = {
    labels: charts?.topSkills?.slice(0, 10).map(s => s._id) || [],
    datasets: [{
      label: 'Occurrences',
      data: charts?.topSkills?.slice(0, 10).map(s => s.count) || [],
      backgroundColor: 'rgba(99, 102, 241, 0.7)',
      borderColor: 'rgba(99, 102, 241, 1)',
      borderWidth: 1,
      borderRadius: 8,
      barThickness: 24
    }]
  };

  // Candidate distribution (match recommendations)
  const distributionData = {
    labels: stats.matchDistribution?.map(m => m._id) || ['No Matches'],
    datasets: [{
      data: stats.matchDistribution?.map(m => m.count) || [stats.totalResumes],
      backgroundColor: ['#22c55e', '#0ea5e9', '#f59e0b', '#ef4444', '#94a3b8'],
      borderWidth: 0
    }]
  };

  // Score trend
  const scoreData = {
    labels: charts?.uploadTrend?.map(t => t._id) || [],
    datasets: [{
      label: 'Uploads',
      data: charts?.uploadTrend?.map(t => t.count) || [],
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#6366f1'
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { size: 11 } },
        grid: { display: false }
      },
      y: {
        ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { size: 11 } },
        grid: { color: isDark ? 'rgba(51,65,85,0.2)' : 'rgba(226,232,240,0.5)' }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard icon={FileText} label="Total Resumes" value={stats.totalResumes} color="primary" delay={0} />
        <StatsCard icon={TrendingUp} label="Average AI Score" value={stats.avgScore} color="accent" delay={0.1} />
        <StatsCard icon={Crown} label="Best Candidate" value={stats.bestCandidate?.candidateName || 'N/A'} color="success" delay={0.2} />
        <StatsCard icon={Users} label="Total Jobs" value={stats.totalJobs} color="warning" delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Top Skills</h3>
          <div className="h-64">
            <Bar data={topSkillsData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Candidate Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Candidate Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={distributionData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: isDark ? '#94a3b8' : '#475569', padding: 16, font: { size: 11 } } } } }} />
          </div>
        </motion.div>
      </div>

      {/* Upload Trend */}
      {charts?.uploadTrend?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Upload Trend (Last 30 Days)</h3>
          <div className="h-48">
            <Line data={scoreData} options={chartOptions} />
          </div>
        </motion.div>
      )}

      {/* Recent Uploads */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200">Recent Uploads</h3>
          <Link to="/shortlist" className="text-xs text-primary-500 hover:text-primary-400 flex items-center gap-1">
            View All <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>AI Score</th>
                <th>Email</th>
                <th>Uploaded</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {stats.recentUploads?.map((resume) => (
                <tr key={resume._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-xs font-bold text-primary-500">
                        {resume.candidateName?.charAt(0) || '?'}
                      </div>
                      <span className="font-medium text-dark-800 dark:text-dark-100">{resume.candidateName}</span>
                    </div>
                  </td>
                  <td>
                    <span className="font-bold" style={{ color: getScoreColor(resume.aiScore) }}>
                      {resume.aiScore}
                    </span>
                  </td>
                  <td className="text-dark-500 dark:text-dark-400">{resume.email || 'N/A'}</td>
                  <td className="text-dark-400">{formatRelativeDate(resume.createdAt)}</td>
                  <td>
                    <Link to={`/candidates/${resume._id}`}>
                      <button className="text-xs text-primary-500 hover:text-primary-400 font-medium">View</button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
