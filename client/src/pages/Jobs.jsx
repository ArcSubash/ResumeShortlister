/**
 * Jobs Page
 * 
 * Create job descriptions, upload JD PDFs, and trigger AI matching.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  Briefcase, Plus, Trash2, Play, FileText, Upload,
  Loader2, CheckCircle, X, MapPin, DollarSign, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { createJob, getJobs, deleteJob, matchResumesWithJob, uploadJD } from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import { getRecommendationBg } from '../utils/helpers';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [matching, setMatching] = useState(null);
  const [matchResults, setMatchResults] = useState(null);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchJobs = async () => {
    try {
      const res = await getJobs();
      setJobs(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const onSubmit = async (data) => {
    setCreating(true);
    try {
      const skills = data.requiredSkills
        ? data.requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      await createJob({ ...data, requiredSkills: skills });
      toast.success('Job created successfully!');
      reset();
      setShowForm(false);
      fetchJobs();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await deleteJob(id);
      toast.success('Job deleted');
      fetchJobs();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleMatch = async (jobId) => {
    setMatching(jobId);
    try {
      const res = await matchResumesWithJob(jobId);
      setMatchResults(res.data);
      toast.success(`Matched ${res.data.totalMatched} candidates!`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setMatching(null);
    }
  };

  const handleJDUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('jd', file);

    try {
      const res = await uploadJD(formData);
      setValue('description', res.data.extractedText);
      toast.success('Job description extracted!');
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <SkeletonLoader type="table" count={5} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm text-dark-500 dark:text-dark-400">
            {jobs.length} job description{jobs.length !== 1 ? 's' : ''}
          </h3>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(!showForm)}
          className="btn-primary text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Cancel' : 'New Job'}
        </motion.button>
      </div>

      {/* Create Job Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-5">Create Job Description</h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Job Title *</label>
                  <input
                    {...register('title', { required: 'Title is required' })}
                    placeholder="e.g. Senior React Developer"
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                  />
                  {errors.title && <p className="text-xs text-danger-500 mt-1">{errors.title.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Company</label>
                  <input
                    {...register('company')}
                    placeholder="e.g. Google"
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Experience</label>
                  <input
                    {...register('experience')}
                    placeholder="e.g. 3-5 years"
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Location</label>
                  <input
                    {...register('location')}
                    placeholder="e.g. Remote"
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Salary</label>
                  <input
                    {...register('salary')}
                    placeholder="e.g. $120k - $150k"
                    className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-dark-600 dark:text-dark-400 block mb-1.5">Required Skills (comma-separated)</label>
                <input
                  {...register('requiredSkills')}
                  placeholder="e.g. React, Node.js, TypeScript, MongoDB"
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-dark-600 dark:text-dark-400">Job Description *</label>
                  <label className="text-xs text-primary-500 cursor-pointer hover:text-primary-400 flex items-center gap-1">
                    <Upload className="w-3 h-3" /> Upload PDF
                    <input type="file" accept=".pdf,.docx" onChange={handleJDUpload} className="hidden" />
                  </label>
                </div>
                <textarea
                  {...register('description', { required: 'Description is required' })}
                  placeholder="Paste the full job description here..."
                  rows={8}
                  className="w-full px-4 py-3 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-800 dark:text-dark-100 text-sm focus:outline-none focus:border-primary-500 transition-colors resize-none"
                />
                {errors.description && <p className="text-xs text-danger-500 mt-1">{errors.description.message}</p>}
              </div>

              <button
                type="submit"
                disabled={creating}
                className="btn-primary text-sm py-2.5 px-6 flex items-center gap-2 disabled:opacity-50"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {creating ? 'Creating...' : 'Create Job'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job descriptions"
          description="Create a job description to start matching candidates against it."
          action="Create First Job"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job, i) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-primary-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-dark-800 dark:text-dark-100">{job.title}</h4>
                    {job.company && <p className="text-xs text-dark-400">{job.company}</p>}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(job._id)}
                  className="text-dark-400 hover:text-danger-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-dark-500 dark:text-dark-400 mb-3 line-clamp-2">
                {job.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {job.experience && (
                  <div className="flex items-center gap-1 text-xs text-dark-400">
                    <Clock className="w-3 h-3" /> {job.experience}
                  </div>
                )}
                {job.location && (
                  <div className="flex items-center gap-1 text-xs text-dark-400">
                    <MapPin className="w-3 h-3" /> {job.location}
                  </div>
                )}
                {job.salary && (
                  <div className="flex items-center gap-1 text-xs text-dark-400">
                    <DollarSign className="w-3 h-3" /> {job.salary}
                  </div>
                )}
              </div>

              {job.requiredSkills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.requiredSkills.slice(0, 6).map((skill, j) => (
                    <Badge key={j} variant="default" size="xs">{skill}</Badge>
                  ))}
                  {job.requiredSkills.length > 6 && (
                    <Badge variant="neutral" size="xs">+{job.requiredSkills.length - 6}</Badge>
                  )}
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleMatch(job._id)}
                disabled={matching === job._id}
                className="btn-primary w-full text-sm py-2 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {matching === job._id ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Matching...</>
                ) : (
                  <><Play className="w-4 h-4" /> Match Resumes</>
                )}
              </motion.button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Match Results Modal */}
      <Modal
        isOpen={!!matchResults}
        onClose={() => setMatchResults(null)}
        title={`Match Results — ${matchResults?.jobTitle}`}
        size="lg"
      >
        {matchResults && (
          <div className="space-y-3">
            <div className="flex gap-3 mb-4">
              <div className="px-3 py-1.5 rounded-lg bg-success-500/10 text-sm font-medium text-success-500">
                {matchResults.totalMatched} Matched
              </div>
              {matchResults.totalErrors > 0 && (
                <div className="px-3 py-1.5 rounded-lg bg-danger-500/10 text-sm font-medium text-danger-500">
                  {matchResults.totalErrors} Errors
                </div>
              )}
            </div>

            {matchResults.results?.map((result, i) => (
              <div
                key={result.resumeId}
                className="flex items-center gap-4 p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50"
              >
                <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center text-sm font-bold text-primary-500">
                  #{i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-dark-800 dark:text-dark-100">{result.candidateName}</p>
                  <div className="flex gap-2 mt-1">
                    {result.matchedSkills?.slice(0, 3).map((skill, j) => (
                      <Badge key={j} variant="default" size="xs">{skill}</Badge>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-primary-500">{result.matchScores?.overall}%</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getRecommendationBg(result.matchRecommendation)}`}>
                    {result.matchRecommendation}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Jobs;
