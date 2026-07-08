/**
 * Candidate Detail Page
 * 
 * Full candidate profile with all AI analysis data.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, Download, FileText, Briefcase,
  GraduationCap, Award, Lightbulb, AlertTriangle,
  CheckCircle, XCircle, ArrowLeft, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getResumeById, downloadResume, exportPDF } from '../services/api';
import ScoreRing from '../components/ui/ScoreRing';
import ProgressBar from '../components/ui/ProgressBar';
import Badge from '../components/ui/Badge';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import { flattenSkills, getRecommendationBg } from '../utils/helpers';

const CandidateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await getResumeById(id);
        setResume(res.data);
      } catch (error) {
        toast.error('Failed to load candidate');
        navigate('/shortlist');
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id]);

  if (loading) return <SkeletonLoader type="profile" />;
  if (!resume) return null;

  const allSkills = flattenSkills(resume.skills);

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-dark-500 hover:text-primary-500 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-primary-500/20">
            {resume.candidateName?.charAt(0) || '?'}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-dark-900 dark:text-white">{resume.candidateName}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-dark-500 dark:text-dark-400">
              {resume.email && (
                <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {resume.email}</span>
              )}
              {resume.phone && (
                <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> {resume.phone}</span>
              )}
            </div>
            {resume.matchRecommendation && (
              <span className={`inline-block mt-3 text-xs font-medium px-3 py-1 rounded-full border ${getRecommendationBg(resume.matchRecommendation)}`}>
                {resume.matchRecommendation}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => downloadResume(id, resume.originalName)}
              className="btn-secondary text-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Resume
            </button>
            <button
              onClick={() => { exportPDF(id); toast.success('PDF exported'); }}
              className="btn-primary text-sm flex items-center gap-2"
            >
              <FileText className="w-4 h-4" /> Report
            </button>
          </div>
        </div>
      </motion.div>

      {/* Scores */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-5">AI Scores</h3>
        <div className="flex flex-wrap justify-center gap-8 mb-6">
          <ScoreRing score={resume.aiScore} label="Overall" size={90} />
          <ScoreRing score={resume.atsScore} label="ATS" size={90} />
          <ScoreRing score={resume.grammarScore} label="Grammar" size={90} />
          <ScoreRing score={resume.formattingScore} label="Format" size={90} />
          <ScoreRing score={resume.readabilityScore} label="Readability" size={90} />
        </div>

        {/* Match Scores (if matched) */}
        {resume.matchScores?.overall > 0 && (
          <div className="pt-5 border-t border-dark-200 dark:border-dark-700">
            <h4 className="text-xs font-bold text-dark-500 uppercase mb-4">Job Match Scores</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ProgressBar value={resume.matchScores.overall} label="Overall Match" />
              <ProgressBar value={resume.matchScores.skill} label="Skill Match" />
              <ProgressBar value={resume.matchScores.experience} label="Experience Match" />
              <ProgressBar value={resume.matchScores.education} label="Education Match" />
              <ProgressBar value={resume.matchScores.keyword} label="Keyword Match" />
            </div>
          </div>
        )}
      </motion.div>

      {/* Summary */}
      {resume.aiSummary && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-500" /> AI Summary
          </h3>
          <p className="text-sm text-dark-600 dark:text-dark-300 leading-relaxed">{resume.aiSummary}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4">Skills</h3>
          {Object.entries(resume.skills || {}).map(([category, skills]) => (
            skills?.length > 0 && (
              <div key={category} className="mb-3">
                <p className="text-xs font-medium text-dark-400 uppercase mb-1.5">
                  {category === 'softSkills' ? 'Soft Skills' : category}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill, i) => (
                    <Badge key={i} variant={category === 'programming' ? 'default' : category === 'frameworks' ? 'accent' : 'neutral'} size="sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )
          ))}
        </motion.div>

        {/* Experience */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-primary-500" /> Experience
          </h3>
          {resume.experience?.length > 0 ? (
            <div className="space-y-4">
              {resume.experience.map((exp, i) => (
                <div key={i} className="relative pl-6 border-l-2 border-primary-500/20">
                  <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-primary-500" />
                  <h4 className="text-sm font-semibold text-dark-800 dark:text-dark-100">{exp.title}</h4>
                  <p className="text-xs text-dark-500">{exp.company} • {exp.duration}</p>
                  <p className="text-xs text-dark-400 mt-1">{exp.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-dark-400">No experience data</p>
          )}
        </motion.div>

        {/* Education */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-accent-500" /> Education
          </h3>
          {resume.education?.length > 0 ? (
            <div className="space-y-3">
              {resume.education.map((edu, i) => (
                <div key={i} className="p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50">
                  <h4 className="text-sm font-semibold text-dark-800 dark:text-dark-100">{edu.degree}</h4>
                  <p className="text-xs text-dark-500">{edu.institution}</p>
                  <p className="text-xs text-dark-400">{edu.year} {edu.gpa && `• GPA: ${edu.gpa}`}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-dark-400">No education data</p>
          )}
        </motion.div>

        {/* Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-4 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-warning-500" /> Projects
          </h3>
          {resume.projects?.length > 0 ? (
            <div className="space-y-3">
              {resume.projects.map((proj, i) => (
                <div key={i} className="p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50">
                  <h4 className="text-sm font-semibold text-dark-800 dark:text-dark-100">{proj.name}</h4>
                  <p className="text-xs text-dark-400 mt-1">{proj.description}</p>
                  {proj.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.technologies.map((tech, j) => (
                        <Badge key={j} variant="neutral" size="xs">{tech}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-dark-400">No projects data</p>
          )}
        </motion.div>
      </div>

      {/* Certifications & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {resume.certifications?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
            <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-success-500" /> Certifications
            </h3>
            <ul className="space-y-2">
              {resume.certifications.map((cert, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                  <CheckCircle className="w-4 h-4 text-success-500 shrink-0 mt-0.5" /> {cert}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {resume.achievements?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="glass-card p-6">
            <h3 className="text-sm font-bold text-dark-700 dark:text-dark-200 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-warning-500" /> Achievements
            </h3>
            <ul className="space-y-2">
              {resume.achievements.map((ach, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                  <CheckCircle className="w-4 h-4 text-warning-500 shrink-0 mt-0.5" /> {ach}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {resume.strengths?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
            <h3 className="text-sm font-bold text-success-500 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Strengths
            </h3>
            <ul className="space-y-2">
              {resume.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-500 mt-2 shrink-0" /> {s}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {resume.weaknesses?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="glass-card p-6">
            <h3 className="text-sm font-bold text-warning-500 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Areas for Improvement
            </h3>
            <ul className="space-y-2">
              {resume.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning-500 mt-2 shrink-0" /> {w}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>

      {/* AI Suggestions */}
      {resume.suggestions?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h3 className="text-sm font-bold text-primary-500 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> AI Suggestions
          </h3>
          <ul className="space-y-2">
            {resume.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                <span className="w-5 h-5 rounded-md bg-primary-500/10 flex items-center justify-center text-primary-500 text-xs font-bold shrink-0">{i + 1}</span>
                {s}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Matched/Missing Skills */}
      {(resume.matchedSkills?.length > 0 || resume.missingSkills?.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {resume.matchedSkills?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <h3 className="text-sm font-bold text-success-500 mb-3">Matched Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {resume.matchedSkills.map((skill, i) => (
                  <Badge key={i} variant="success" size="sm">{skill}</Badge>
                ))}
              </div>
            </motion.div>
          )}

          {resume.missingSkills?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <h3 className="text-sm font-bold text-danger-500 mb-3">Missing Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {resume.missingSkills.map((skill, i) => (
                  <Badge key={i} variant="danger" size="sm">{skill}</Badge>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default CandidateDetail;
