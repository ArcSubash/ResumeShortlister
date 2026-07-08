/**
 * AI Tools Page
 * 
 * Access all bonus AI features: interview questions, cover letter,
 * best job role, keyword density, skill gaps, career suggestions,
 * resume tips, and strength radar.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, FileText, Target, BarChart3, GitCompare,
  Rocket, Lightbulb, Radar, Loader2, Sparkles, ChevronRight
} from 'lucide-react';
import {
  Chart as ChartJS, RadialLinearScale, PointElement, LineElement,
  Filler, Tooltip, Legend
} from 'chart.js';
import { Radar as RadarChart } from 'react-chartjs-2';
import toast from 'react-hot-toast';
import {
  getResumes, getJobs,
  getInterviewQuestions, getCoverLetter, getBestJobRole,
  getKeywordDensity, getSkillGaps, getCareerSuggestions,
  getResumeTips, getStrengthRadar
} from '../services/api';
import { useTheme } from '../context/ThemeContext';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import SkeletonLoader from '../components/ui/SkeletonLoader';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const aiTools = [
  { id: 'interview', icon: MessageSquare, title: 'Interview Questions', desc: 'Generate role-specific interview questions for a candidate.', color: 'from-violet-500 to-purple-600', needsJob: true },
  { id: 'cover-letter', icon: FileText, title: 'Cover Letter', desc: 'Generate a professional cover letter for a candidate.', color: 'from-blue-500 to-cyan-500', needsJob: true },
  { id: 'best-role', icon: Target, title: 'Best Job Role', desc: 'Suggest the most suitable job roles for a candidate.', color: 'from-emerald-500 to-teal-500', needsJob: false },
  { id: 'keywords', icon: BarChart3, title: 'Keyword Density', desc: 'Analyze keyword frequency and ATS optimization.', color: 'from-amber-500 to-orange-500', needsJob: false },
  { id: 'skill-gaps', icon: GitCompare, title: 'Skill Gap Analysis', desc: 'Identify gaps between resume and job requirements.', color: 'from-pink-500 to-rose-500', needsJob: true },
  { id: 'career', icon: Rocket, title: 'Career Suggestions', desc: 'Get career growth roadmap and development tips.', color: 'from-indigo-500 to-blue-600', needsJob: false },
  { id: 'tips', icon: Lightbulb, title: 'Resume Tips', desc: 'Get detailed resume improvement suggestions.', color: 'from-cyan-500 to-teal-500', needsJob: false },
  { id: 'radar', icon: Radar, title: 'Strength Radar', desc: 'Visualize candidate strengths across dimensions.', color: 'from-fuchsia-500 to-purple-600', needsJob: false },
];

const AITools = () => {
  const { isDark } = useTheme();
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resumesRes, jobsRes] = await Promise.all([getResumes({ limit: 100 }), getJobs()]);
        setResumes(resumesRes.data?.resumes || []);
        setJobs(jobsRes.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExecute = async () => {
    if (!selectedResume) {
      toast.error('Please select a candidate');
      return;
    }
    if (selectedTool?.needsJob && !selectedJob) {
      toast.error('Please select a job description');
      return;
    }

    setProcessing(true);
    setResult(null);

    try {
      let res;
      switch (selectedTool.id) {
        case 'interview':
          res = await getInterviewQuestions(selectedResume, selectedJob);
          break;
        case 'cover-letter':
          res = await getCoverLetter(selectedResume, selectedJob);
          break;
        case 'best-role':
          res = await getBestJobRole(selectedResume);
          break;
        case 'keywords':
          res = await getKeywordDensity(selectedResume);
          break;
        case 'skill-gaps':
          res = await getSkillGaps(selectedResume, selectedJob);
          break;
        case 'career':
          res = await getCareerSuggestions(selectedResume);
          break;
        case 'tips':
          res = await getResumeTips(selectedResume);
          break;
        case 'radar':
          res = await getStrengthRadar(selectedResume);
          break;
        default:
          throw new Error('Unknown tool');
      }
      setResult(res.data);
      toast.success('AI analysis complete!');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;

    switch (selectedTool?.id) {
      case 'interview':
        return (
          <div className="space-y-5">
            {['technical', 'behavioral', 'situational', 'roleSpecific'].map(cat => (
              result[cat]?.length > 0 && (
                <div key={cat}>
                  <h4 className="text-sm font-bold text-dark-700 dark:text-dark-200 capitalize mb-3">{cat.replace(/([A-Z])/g, ' $1')}</h4>
                  <div className="space-y-2">
                    {result[cat].map((q, i) => (
                      <div key={i} className="p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50">
                        <p className="text-sm text-dark-800 dark:text-dark-100">{q.question}</p>
                        <div className="flex gap-2 mt-2">
                          {q.difficulty && <Badge size="xs" variant={q.difficulty === 'Hard' ? 'danger' : q.difficulty === 'Medium' ? 'warning' : 'success'}>{q.difficulty}</Badge>}
                          {q.topic && <Badge size="xs" variant="neutral">{q.topic}</Badge>}
                          {q.purpose && <Badge size="xs" variant="neutral">{q.purpose}</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        );

      case 'cover-letter':
        return (
          <div>
            <div className="p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 whitespace-pre-wrap text-sm text-dark-700 dark:text-dark-200 leading-relaxed">
              {result.coverLetter}
            </div>
            {result.keyHighlights?.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-bold text-dark-500 mb-2">Key Highlights</h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.keyHighlights.map((h, i) => <Badge key={i} size="sm" variant="default">{h}</Badge>)}
                </div>
              </div>
            )}
          </div>
        );

      case 'best-role':
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-r from-primary-500/10 to-accent-500/10 border border-primary-500/20">
              <p className="text-xs font-medium text-primary-400 mb-1">Best Fit</p>
              <p className="text-xl font-bold text-dark-800 dark:text-white">{result.topRole}</p>
              <p className="text-xs text-dark-400 mt-1">Seniority: {result.seniorityLevel}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark-500 mb-2">Alternative Roles</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.alternativeRoles?.map((r, i) => <Badge key={i} size="sm" variant="accent">{r}</Badge>)}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold text-dark-500 mb-2">Industry Fit</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.industryFit?.map((ind, i) => <Badge key={i} size="sm" variant="neutral">{ind}</Badge>)}
              </div>
            </div>
            <p className="text-sm text-dark-500 dark:text-dark-400">{result.reasoning}</p>
          </div>
        );

      case 'keywords':
        return (
          <div className="space-y-4">
            {result.topKeywords?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-dark-500 mb-2">Top Keywords</h4>
                <div className="space-y-1">
                  {result.topKeywords.slice(0, 15).map((kw, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                      <span className="text-sm text-dark-800 dark:text-dark-100">{kw.keyword}</span>
                      <div className="flex items-center gap-2">
                        <Badge size="xs" variant="neutral">{kw.category}</Badge>
                        <span className="text-xs font-bold text-primary-500">×{kw.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result.missingKeywords?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-danger-500 mb-2">Missing Keywords</h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords.map((kw, i) => <Badge key={i} size="sm" variant="danger">{kw}</Badge>)}
                </div>
              </div>
            )}
          </div>
        );

      case 'skill-gaps':
        return (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-primary-500/10 text-center">
              <p className="text-xs text-primary-400">Overall Gap Score</p>
              <p className="text-3xl font-bold text-primary-500">{result.overallGapScore}%</p>
            </div>
            {result.missingSkills?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-danger-500 mb-2">Missing Skills</h4>
                <div className="space-y-2">
                  {result.missingSkills.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                      <span className="text-sm text-dark-800 dark:text-dark-100">{s.skill}</span>
                      <div className="flex gap-2">
                        <Badge size="xs" variant={s.importance === 'Critical' ? 'danger' : 'warning'}>{s.importance}</Badge>
                        {s.learningTime && <Badge size="xs" variant="neutral">{s.learningTime}</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result.recommendations?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-dark-500 mb-2">Recommendations</h4>
                <ul className="space-y-1">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                      <ChevronRight className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case 'career':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-dark-50 dark:bg-dark-800/50">
                <p className="text-xs text-dark-400">Current Level</p>
                <p className="font-bold text-dark-800 dark:text-white">{result.currentLevel}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary-500/10">
                <p className="text-xs text-primary-400">Next Role</p>
                <p className="font-bold text-dark-800 dark:text-white">{result.nextRole}</p>
              </div>
            </div>
            {result.skillsToLearn?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-dark-500 mb-2">Skills to Learn</h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.skillsToLearn.map((s, i) => <Badge key={i} size="sm" variant="accent">{s}</Badge>)}
                </div>
              </div>
            )}
            {result.tips?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-dark-500 mb-2">Career Tips</h4>
                <ul className="space-y-1.5">
                  {result.tips.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                      <Rocket className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case 'tips':
        return (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-primary-500/10 text-center">
              <p className="text-xs text-primary-400">Overall Grade</p>
              <p className="text-3xl font-bold text-primary-500">{result.overallGrade}</p>
            </div>
            {['contentTips', 'formatTips', 'atsTips', 'impactTips', 'languageTips'].map(cat => (
              result[cat]?.length > 0 && (
                <div key={cat}>
                  <h4 className="text-xs font-bold text-dark-500 capitalize mb-2">{cat.replace('Tips', ' Tips').replace(/([A-Z])/g, ' $1')}</h4>
                  <ul className="space-y-1">
                    {result[cat].map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-dark-600 dark:text-dark-300">
                        <Lightbulb className="w-4 h-4 text-warning-500 shrink-0 mt-0.5" /> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ))}
          </div>
        );

      case 'radar':
        if (!result.dimensions) return null;
        const radarData = {
          labels: result.dimensions.map(d => d.name),
          datasets: [{
            label: 'Score',
            data: result.dimensions.map(d => d.score),
            backgroundColor: 'rgba(99, 102, 241, 0.2)',
            borderColor: '#6366f1',
            borderWidth: 2,
            pointBackgroundColor: '#6366f1',
            pointRadius: 4
          }]
        };
        return (
          <div>
            <div className="h-80">
              <RadarChart data={radarData} options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { color: isDark ? '#64748b' : '#94a3b8', backdropColor: 'transparent', font: { size: 10 } },
                    pointLabels: { color: isDark ? '#94a3b8' : '#475569', font: { size: 11 } },
                    grid: { color: isDark ? 'rgba(51,65,85,0.3)' : 'rgba(226,232,240,0.5)' }
                  }
                },
                plugins: { legend: { display: false } }
              }} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="p-2 rounded-lg bg-success-500/10 text-center">
                <p className="text-xs text-success-500">Top Strength</p>
                <p className="text-sm font-bold text-dark-800 dark:text-white">{result.topStrength}</p>
              </div>
              <div className="p-2 rounded-lg bg-warning-500/10 text-center">
                <p className="text-xs text-warning-500">Area to Improve</p>
                <p className="text-sm font-bold text-dark-800 dark:text-white">{result.areaToImprove}</p>
              </div>
            </div>
          </div>
        );

      default:
        return <pre className="text-xs text-dark-500 overflow-auto">{JSON.stringify(result, null, 2)}</pre>;
    }
  };

  if (loading) return <SkeletonLoader type="card" count={8} />;

  return (
    <div className="space-y-6">
      {/* Tool Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {aiTools.map((tool, i) => (
          <motion.div
            key={tool.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -4, scale: 1.02 }}
            onClick={() => { setSelectedTool(tool); setResult(null); }}
            className="glass-card p-5 cursor-pointer group"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
              <tool.icon className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-bold text-dark-800 dark:text-dark-100 text-sm mb-1">{tool.title}</h4>
            <p className="text-xs text-dark-500 dark:text-dark-400">{tool.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Tool Modal */}
      <Modal
        isOpen={!!selectedTool}
        onClose={() => { setSelectedTool(null); setResult(null); }}
        title={selectedTool?.title || ''}
        size="lg"
      >
        <div className="space-y-4">
          {/* Selectors */}
          <div>
            <label className="text-xs font-medium text-dark-500 block mb-1.5">Select Candidate *</label>
            <select
              value={selectedResume}
              onChange={(e) => setSelectedResume(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100"
            >
              <option value="">Choose a candidate...</option>
              {resumes.map(r => (
                <option key={r._id} value={r._id}>{r.candidateName} (Score: {r.aiScore})</option>
              ))}
            </select>
          </div>

          {selectedTool?.needsJob && (
            <div>
              <label className="text-xs font-medium text-dark-500 block mb-1.5">Select Job Description *</label>
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm text-dark-800 dark:text-dark-100"
              >
                <option value="">Choose a job...</option>
                {jobs.map(j => (
                  <option key={j._id} value={j._id}>{j.title} {j.company ? `— ${j.company}` : ''}</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleExecute}
            disabled={processing}
            className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {processing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate</>
            )}
          </button>

          {/* Result */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-4 border-t border-dark-200 dark:border-dark-700"
            >
              {renderResult()}
            </motion.div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default AITools;
