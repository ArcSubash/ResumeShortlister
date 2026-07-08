/**
 * Shortlist Page
 * 
 * Ranked candidates table with sort, search, filter, and export.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ListChecks, Search, Filter, Download, FileDown,
  ChevronUp, ChevronDown, Eye, Trash2, ArrowUpDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getResumes, deleteResume, exportCSV, exportExcel } from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import { getScoreColor, getRecommendationBg, flattenSkills } from '../utils/helpers';
import { useDebounce } from '../hooks/useCustomHooks';

const Shortlist = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('score');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterScore, setFilterScore] = useState('');
  const [filterRecommendation, setFilterRecommendation] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const params = {
        sortBy,
        sortOrder,
        limit: 100
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (filterScore) params.minScore = filterScore;
      if (filterRecommendation) params.matchRecommendation = filterRecommendation;

      const res = await getResumes(params);
      setResumes(res.data?.resumes || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResumes(); }, [debouncedSearch, sortBy, sortOrder, filterScore, filterRecommendation]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await deleteResume(id);
      toast.success('Resume deleted');
      fetchResumes();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <ArrowUpDown className="w-3 h-3 text-dark-400" />;
    return sortOrder === 'desc' ? <ChevronDown className="w-3 h-3 text-primary-500" /> : <ChevronUp className="w-3 h-3 text-primary-500" />;
  };

  if (loading && resumes.length === 0) return <SkeletonLoader type="table" count={8} />;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, skill, email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100 focus:outline-none focus:border-primary-500 transition-colors"
          />
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary text-sm flex items-center gap-2 ${showFilters ? 'bg-primary-500/20' : ''}`}
        >
          <Filter className="w-4 h-4" /> Filters
        </button>

        {/* Export */}
        <div className="flex gap-2">
          <button onClick={() => { exportCSV(); toast.success('CSV exported'); }} className="btn-secondary text-sm flex items-center gap-1">
            <FileDown className="w-4 h-4" /> CSV
          </button>
          <button onClick={() => { exportExcel(); toast.success('Excel exported'); }} className="btn-secondary text-sm flex items-center gap-1">
            <Download className="w-4 h-4" /> Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card p-4 flex flex-wrap gap-4"
        >
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1">Min AI Score</label>
            <select
              value={filterScore}
              onChange={(e) => setFilterScore(e.target.value)}
              className="px-3 py-2 rounded-lg bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100"
            >
              <option value="">All</option>
              <option value="80">80+</option>
              <option value="60">60+</option>
              <option value="40">40+</option>
              <option value="20">20+</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1">Match Level</label>
            <select
              value={filterRecommendation}
              onChange={(e) => setFilterRecommendation(e.target.value)}
              className="px-3 py-2 rounded-lg bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100"
            >
              <option value="">All</option>
              <option value="Excellent Match">Excellent Match</option>
              <option value="Strong Match">Strong Match</option>
              <option value="Average Match">Average Match</option>
              <option value="Weak Match">Weak Match</option>
            </select>
          </div>
          <button
            onClick={() => { setFilterScore(''); setFilterRecommendation(''); }}
            className="self-end text-xs text-danger-500 hover:text-danger-400"
          >
            Clear Filters
          </button>
        </motion.div>
      )}

      {/* Table */}
      {resumes.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No candidates found"
          description={search ? 'Try adjusting your search or filters.' : 'Upload resumes and match them against a job to see rankings.'}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">#</th>
                  <th className="cursor-pointer" onClick={() => handleSort('name')}>
                    <span className="flex items-center gap-1">Candidate <SortIcon field="name" /></span>
                  </th>
                  <th className="cursor-pointer" onClick={() => handleSort('score')}>
                    <span className="flex items-center gap-1">AI Score <SortIcon field="score" /></span>
                  </th>
                  <th className="cursor-pointer" onClick={() => handleSort('match')}>
                    <span className="flex items-center gap-1">Match % <SortIcon field="match" /></span>
                  </th>
                  <th>Skills</th>
                  <th>Recommendation</th>
                  <th className="w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map((resume, i) => (
                  <motion.tr
                    key={resume._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <td>
                      <span className="text-xs font-bold text-dark-400">{i + 1}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-xs font-bold text-primary-500 shrink-0">
                          {resume.candidateName?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="font-medium text-dark-800 dark:text-dark-100 text-sm">{resume.candidateName}</p>
                          <p className="text-xs text-dark-400">{resume.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-base font-bold" style={{ color: getScoreColor(resume.aiScore) }}>
                        {resume.aiScore}
                      </span>
                    </td>
                    <td>
                      <span className="text-sm font-semibold text-primary-500">
                        {resume.matchScores?.overall || 0}%
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {flattenSkills(resume.skills)?.slice(0, 3).map((skill, j) => (
                          <Badge key={j} size="xs" variant="default">{skill}</Badge>
                        ))}
                        {flattenSkills(resume.skills)?.length > 3 && (
                          <Badge size="xs" variant="neutral">+{flattenSkills(resume.skills).length - 3}</Badge>
                        )}
                      </div>
                    </td>
                    <td>
                      {resume.matchRecommendation ? (
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getRecommendationBg(resume.matchRecommendation)}`}>
                          {resume.matchRecommendation}
                        </span>
                      ) : (
                        <span className="text-xs text-dark-400">Not matched</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Link to={`/candidates/${resume._id}`}>
                          <button className="w-7 h-7 rounded-lg bg-primary-500/10 flex items-center justify-center text-primary-500 hover:bg-primary-500/20 transition-colors">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(resume._id)}
                          className="w-7 h-7 rounded-lg bg-danger-500/10 flex items-center justify-center text-danger-500 hover:bg-danger-500/20 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Shortlist;
