/**
 * Upload Page
 * 
 * Drag & drop multi-file upload with progress and AI analysis status.
 */

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, FileText, X, CheckCircle, AlertCircle, Loader2, CloudUpload } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadResumes } from '../services/api';
import { formatFileSize, getScoreColor } from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

const Upload = () => {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  const validateFile = (file) => {
    if (file.size > maxSize) {
      toast.error(`${file.name} exceeds 10MB limit`);
      return false;
    }
    const ext = file.name.toLowerCase().split('.').pop();
    if (!allowedTypes.includes(file.type) && !['pdf', 'docx'].includes(ext)) {
      toast.error(`${file.name} is not a PDF or DOCX file`);
      return false;
    }
    return true;
  };

  const addFiles = useCallback((newFiles) => {
    const validFiles = Array.from(newFiles).filter(validateFile);
    const total = files.length + validFiles.length;
    if (total > 10) {
      toast.error('Maximum 10 files allowed');
      return;
    }
    setFiles(prev => [...prev, ...validFiles]);
  }, [files]);

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    files.forEach(file => formData.append('resumes', file));

    try {
      const response = await uploadResumes(formData, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      });

      setResults(response.data);
      toast.success(`${response.data.uploaded} resume(s) uploaded and analyzed!`);
      setFiles([]);
    } catch (error) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`drop-zone p-12 text-center cursor-pointer transition-all ${
          dragActive ? 'active scale-[1.02]' : ''
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          onChange={(e) => addFiles(e.target.files)}
          className="hidden"
        />

        <motion.div
          animate={{ y: dragActive ? -10 : 0 }}
          transition={{ type: 'spring' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 flex items-center justify-center mx-auto mb-4">
            <CloudUpload className="w-8 h-8 text-primary-500" />
          </div>
          <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-2">
            {dragActive ? 'Drop files here' : 'Drag & Drop Resumes'}
          </h3>
          <p className="text-sm text-dark-500 dark:text-dark-400 mb-3">
            or click to browse • PDF, DOCX • Max 10MB each
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-dark-400">
            <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</span>
            <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> DOCX</span>
            <span>Max 10 files</span>
          </div>
        </motion.div>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200">
                Selected Files ({files.length}/10)
              </h3>
              <button
                onClick={() => setFiles([])}
                className="text-xs text-danger-500 hover:text-danger-400"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2">
              {files.map((file, index) => (
                <motion.div
                  key={`${file.name}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    file.name.endsWith('.pdf') ? 'bg-danger-500/10 text-danger-500' : 'bg-accent-500/10 text-accent-500'
                  }`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-800 dark:text-dark-100 truncate">{file.name}</p>
                    <p className="text-xs text-dark-400">{formatFileSize(file.size)}</p>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="w-7 h-7 rounded-lg bg-dark-200 dark:bg-dark-700 flex items-center justify-center text-dark-400 hover:text-danger-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Upload Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleUpload}
              disabled={uploading}
              className="btn-primary w-full mt-4 py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing with AI... {uploadProgress}%
                </>
              ) : (
                <>
                  <UploadIcon className="w-5 h-5" />
                  Upload & Analyze ({files.length} file{files.length > 1 ? 's' : ''})
                </>
              )}
            </motion.button>

            {/* Progress Bar */}
            {uploading && (
              <div className="mt-3">
                <div className="w-full bg-dark-200 dark:bg-dark-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                  />
                </div>
                <p className="text-xs text-dark-400 mt-2 text-center">
                  {uploadProgress < 100 ? 'Uploading files...' : 'AI is analyzing your resumes. This may take a moment...'}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5"
          >
            <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Analysis Results</h3>

            {/* Summary */}
            <div className="flex gap-4 mb-5">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success-500/10">
                <CheckCircle className="w-4 h-4 text-success-500" />
                <span className="text-sm font-medium text-success-500">{results.uploaded} Analyzed</span>
              </div>
              {results.failed > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-danger-500/10">
                  <AlertCircle className="w-4 h-4 text-danger-500" />
                  <span className="text-sm font-medium text-danger-500">{results.failed} Failed</span>
                </div>
              )}
            </div>

            {/* Results list */}
            <div className="space-y-3">
              {results.resumes?.map((resume) => (
                <div
                  key={resume._id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50 cursor-pointer hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors"
                  onClick={() => navigate(`/candidates/${resume._id}`)}
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-sm font-bold text-primary-500">
                    {resume.candidateName?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-800 dark:text-dark-100">{resume.candidateName}</p>
                    <p className="text-xs text-dark-400">{resume.email || resume.originalName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold" style={{ color: getScoreColor(resume.aiScore) }}>
                      {resume.aiScore}
                    </p>
                    <p className="text-[10px] text-dark-400">AI Score</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={() => navigate('/shortlist')} className="btn-primary text-sm flex-1">
                View Shortlist
              </button>
              <button onClick={() => { setResults(null); }} className="btn-secondary text-sm flex-1">
                Upload More
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;
