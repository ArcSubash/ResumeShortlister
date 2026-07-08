/**
 * API Service
 * 
 * Centralized Axios instance and all API call functions.
 * Uses the Vite proxy for API calls (configured in vite.config.js).
 */

import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 minutes (AI calls can be slow)
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── Resume APIs ────────────────────────────────────────────

export const uploadResumes = (formData, onUploadProgress) => {
  return api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 300000, // 5 minutes for AI analysis
    onUploadProgress
  });
};

export const getResumes = (params = {}) => {
  return api.get('/resumes', { params });
};

export const getResumeById = (id) => {
  return api.get(`/resumes/${id}`);
};

export const deleteResume = (id) => {
  return api.delete(`/resumes/${id}`);
};

export const downloadResume = async (id, filename) => {
  const response = await axios.get(`/api/resumes/${id}/download`, {
    responseType: 'blob'
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename || 'resume');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// ─── Job APIs ───────────────────────────────────────────────

export const createJob = (data) => {
  return api.post('/jobs', data);
};

export const uploadJD = (formData) => {
  return api.post('/jobs/upload-jd', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getJobs = () => {
  return api.get('/jobs');
};

export const getJobById = (id) => {
  return api.get(`/jobs/${id}`);
};

export const deleteJob = (id) => {
  return api.delete(`/jobs/${id}`);
};

export const matchResumesWithJob = (jobId) => {
  return api.post(`/jobs/${jobId}/match`, {}, { timeout: 300000 });
};

// ─── Analytics APIs ─────────────────────────────────────────

export const getDashboardStats = () => {
  return api.get('/analytics/dashboard');
};

export const getAnalyticsCharts = () => {
  return api.get('/analytics/charts');
};

// ─── AI Feature APIs ────────────────────────────────────────

export const getInterviewQuestions = (resumeId, jobId, jobDescription) => {
  return api.post('/ai/interview-questions', { resumeId, jobId, jobDescription });
};

export const getCoverLetter = (resumeId, jobId) => {
  return api.post('/ai/cover-letter', { resumeId, jobId });
};

export const getBestJobRole = (resumeId) => {
  return api.post('/ai/best-job-role', { resumeId });
};

export const getKeywordDensity = (resumeId) => {
  return api.post('/ai/keyword-density', { resumeId });
};

export const getSkillGaps = (resumeId, jobId, jobDescription) => {
  return api.post('/ai/skill-gaps', { resumeId, jobId, jobDescription });
};

export const getCareerSuggestions = (resumeId) => {
  return api.post('/ai/career-suggestions', { resumeId });
};

export const getResumeTips = (resumeId) => {
  return api.post('/ai/resume-tips', { resumeId });
};

export const getStrengthRadar = (resumeId) => {
  return api.post('/ai/strength-radar', { resumeId });
};

// ─── Export APIs ────────────────────────────────────────────

export const exportPDF = async (id) => {
  const response = await axios.get(`/api/export/pdf/${id}`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'resume-report.pdf');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const exportCSV = async () => {
  const response = await axios.get('/api/export/csv', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'resumes-export.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const exportExcel = async () => {
  const response = await axios.get('/api/export/excel', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'resumes-export.xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default api;
