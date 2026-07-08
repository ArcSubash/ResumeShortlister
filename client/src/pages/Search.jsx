/**
 * Search Page
 * 
 * Universal search by name, skill, experience, college, education, score.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, Filter, User, X } from 'lucide-react';
import { getResumes } from '../services/api';
import { useDebounce } from '../hooks/useCustomHooks';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { getScoreColor, flattenSkills, getRecommendationBg } from '../utils/helpers';

const Search = () => {
  const [query, setQuery] = useState('');
  const [skill, setSkill] = useState('');
  const [education, setEducation] = useState('');
  const [minScore, setMinScore] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const debouncedQuery = useDebounce(query, 400);
  const debouncedSkill = useDebounce(skill, 400);

  useEffect(() => {
    if (!debouncedQuery && !debouncedSkill && !education && !minScore) {
      setResults([]);
      setSearched(false);
      return;
    }

    const search = async () => {
      setLoading(true);
      try {
        const params = { limit: 50 };
        if (debouncedQuery) params.search = debouncedQuery;
        if (debouncedSkill) params.skill = debouncedSkill;
        if (education) params.education = education;
        if (minScore) params.minScore = minScore;

        const res = await getResumes(params);
        setResults(res.data?.resumes || []);
        setSearched(true);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    search();
  }, [debouncedQuery, debouncedSkill, education, minScore]);

  const clearAll = () => {
    setQuery('');
    setSkill('');
    setEducation('');
    setMinScore('');
    setResults([]);
    setSearched(false);
  };

  const hasFilters = query || skill || education || minScore;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5"
      >
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by candidate name, email, or keywords..."
            className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-base focus:outline-none focus:border-primary-500 transition-colors"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1">Skill</label>
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g. React, Python"
              className="w-full px-3 py-2 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1">Education</label>
            <input
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. Bachelor, MBA"
              className="w-full px-3 py-2 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1">Min Score</label>
            <select
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100"
            >
              <option value="">Any</option>
              <option value="90">90+</option>
              <option value="80">80+</option>
              <option value="70">70+</option>
              <option value="60">60+</option>
              <option value="50">50+</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-danger-500 hover:text-danger-400 mt-3">
            Clear all filters
          </button>
        )}
      </motion.div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Results */}
      {!loading && searched && results.length === 0 && (
        <EmptyState
          icon={SearchIcon}
          title="No candidates found"
          description="Try adjusting your search terms or filters."
        />
      )}

      <AnimatePresence>
        {!loading && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-sm text-dark-500 mb-4">{results.length} result{results.length !== 1 ? 's' : ''} found</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((resume, i) => (
                <motion.div
                  key={resume._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link to={`/candidates/${resume._id}`}>
                    <div className="glass-card p-5 hover:border-primary-500/30 transition-all">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-lg font-bold text-primary-500 shrink-0">
                          {resume.candidateName?.charAt(0) || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-dark-800 dark:text-dark-100">{resume.candidateName}</h4>
                          <p className="text-xs text-dark-400 mt-0.5">{resume.email || 'No email'}</p>

                          <div className="flex flex-wrap gap-1 mt-2">
                            {flattenSkills(resume.skills)?.slice(0, 4).map((skill, j) => (
                              <Badge key={j} size="xs" variant="default">{skill}</Badge>
                            ))}
                          </div>

                          <div className="flex items-center gap-3 mt-3">
                            <div>
                              <span className="text-lg font-bold" style={{ color: getScoreColor(resume.aiScore) }}>
                                {resume.aiScore}
                              </span>
                              <span className="text-[10px] text-dark-400 ml-1">AI Score</span>
                            </div>
                            {resume.matchRecommendation && (
                              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getRecommendationBg(resume.matchRecommendation)}`}>
                                {resume.matchRecommendation}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Search;
