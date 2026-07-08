/**
 * Analytics Page
 * 
 * Full analytics dashboard with multiple charts and leaderboard.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, RadialLinearScale,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Doughnut, Line, Pie, PolarArea } from 'react-chartjs-2';
import { BarChart3, Crown, TrendingUp } from 'lucide-react';
import { getAnalyticsCharts, getDashboardStats } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { getScoreColor } from '../utils/helpers';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, RadialLinearScale, Title, Tooltip, Legend, Filler);

const Analytics = () => {
  const { isDark } = useTheme();
  const [charts, setCharts] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [chartsRes, statsRes] = await Promise.all([
          getAnalyticsCharts(),
          getDashboardStats()
        ]);
        setCharts(chartsRes.data);
        setStats(statsRes.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => <SkeletonLoader key={i} type="chart" />)}
      </div>
    );
  }

  if (!charts || !stats || stats.totalResumes === 0) {
    return <EmptyState icon={BarChart3} title="No data yet" description="Upload resumes to see analytics and insights." />;
  }

  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(51,65,85,0.2)' : 'rgba(226,232,240,0.5)';

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: gridColor } }
    }
  };

  const doughnutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: textColor, padding: 12, font: { size: 11 } } } }
  };

  // Chart colors
  const colors = ['#6366f1', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#06b6d4'];

  // Top Skills Bar Chart
  const topSkillsData = {
    labels: charts.topSkills?.map(s => s._id) || [],
    datasets: [{
      data: charts.topSkills?.map(s => s.count) || [],
      backgroundColor: colors.slice(0, charts.topSkills?.length || 0).map(c => c + '99'),
      borderColor: colors.slice(0, charts.topSkills?.length || 0),
      borderWidth: 1,
      borderRadius: 6,
      barThickness: 20
    }]
  };

  // Score Distribution
  const scoreBucketLabels = { 0: '0-19', 20: '20-39', 40: '40-59', 60: '60-79', 80: '80-100' };
  const scoreDistData = {
    labels: charts.scoreDistribution?.map(s => scoreBucketLabels[s._id] || s._id) || [],
    datasets: [{
      data: charts.scoreDistribution?.map(s => s.count) || [],
      backgroundColor: ['#ef4444', '#f59e0b', '#eab308', '#0ea5e9', '#22c55e'],
      borderWidth: 0
    }]
  };

  // Education Distribution
  const educationData = {
    labels: charts.educationDistribution?.filter(e => e._id).map(e => e._id) || [],
    datasets: [{
      data: charts.educationDistribution?.filter(e => e._id).map(e => e.count) || [],
      backgroundColor: colors,
      borderWidth: 0
    }]
  };

  // Technology Count
  const techData = {
    labels: charts.technologyCount?.slice(0, 12).map(t => t._id) || [],
    datasets: [{
      label: 'Count',
      data: charts.technologyCount?.slice(0, 12).map(t => t.count) || [],
      backgroundColor: 'rgba(99, 102, 241, 0.6)',
      borderColor: '#6366f1',
      borderWidth: 1,
      borderRadius: 6,
      barThickness: 18
    }]
  };

  // Upload Trend
  const trendData = {
    labels: charts.uploadTrend?.map(t => t._id?.split('-').slice(1).join('/')) || [],
    datasets: [{
      label: 'Uploads',
      data: charts.uploadTrend?.map(t => t.count) || [],
      borderColor: '#6366f1',
      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: '#6366f1'
    }]
  };

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold gradient-text">{stats.totalResumes}</p>
          <p className="text-xs text-dark-400 mt-1">Total Resumes</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold" style={{ color: getScoreColor(stats.avgScore) }}>{stats.avgScore}</p>
          <p className="text-xs text-dark-400 mt-1">Avg AI Score</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-primary-500">{stats.totalJobs}</p>
          <p className="text-xs text-dark-400 mt-1">Total Jobs</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-success-500">{charts.topSkills?.length || 0}</p>
          <p className="text-xs text-dark-400 mt-1">Unique Skills</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Skills */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Top Skills</h3>
          <div className="h-72"><Bar data={topSkillsData} options={{ ...chartOpts, indexAxis: 'y' }} /></div>
        </motion.div>

        {/* Score Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Score Distribution</h3>
          <div className="h-72 flex items-center justify-center"><Doughnut data={scoreDistData} options={doughnutOpts} /></div>
        </motion.div>

        {/* Technologies */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Most Common Technologies</h3>
          <div className="h-72"><Bar data={techData} options={chartOpts} /></div>
        </motion.div>

        {/* Education */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Education Distribution</h3>
          <div className="h-72 flex items-center justify-center"><Pie data={educationData} options={doughnutOpts} /></div>
        </motion.div>
      </div>

      {/* Upload Trend (full width) */}
      {charts.uploadTrend?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-500" /> Resume Upload Trend
          </h3>
          <div className="h-48"><Line data={trendData} options={chartOpts} /></div>
        </motion.div>
      )}

      {/* Top Candidates Leaderboard */}
      {charts.topCandidates?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-5">
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4 flex items-center gap-2">
            <Crown className="w-4 h-4 text-warning-500" /> Top Candidates
          </h3>
          <div className="space-y-2">
            {charts.topCandidates.map((candidate, i) => (
              <Link key={candidate._id} to={`/candidates/${candidate._id}`}>
                <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-primary-500/5 transition-colors">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                    i === 0 ? 'bg-warning-500/10 text-warning-500' :
                    i === 1 ? 'bg-dark-300/20 text-dark-500' :
                    i === 2 ? 'bg-amber-700/10 text-amber-700' :
                    'bg-dark-100 dark:bg-dark-800 text-dark-400'
                  }`}>
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-dark-800 dark:text-dark-100">{candidate.candidateName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold" style={{ color: getScoreColor(candidate.aiScore) }}>
                      {candidate.aiScore}
                    </p>
                    <p className="text-[10px] text-dark-400">AI Score</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Analytics;
