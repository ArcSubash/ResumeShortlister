/**
 * Home Page — Beautiful Landing Page
 * 
 * Hero, features, how it works, statistics, FAQ, footer.
 */

import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Brain, Upload, BarChart3, ListChecks, Sparkles, Search,
  FileText, Zap, Shield, ChevronDown, ChevronRight,
  ArrowRight, Star, Users, TrendingUp, Award
} from 'lucide-react';
import { useState } from 'react';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } }
};

const features = [
  { icon: Brain, title: 'AI-Powered Analysis', desc: 'Gemini AI extracts skills, experience, and generates comprehensive scores for every resume.', color: 'from-violet-500 to-purple-600' },
  { icon: ListChecks, title: 'Smart Shortlisting', desc: 'Automatically rank candidates based on job requirements with detailed match percentages.', color: 'from-blue-500 to-cyan-500' },
  { icon: BarChart3, title: 'Rich Analytics', desc: 'Visualize candidate data with interactive charts, score distributions, and skill analysis.', color: 'from-emerald-500 to-teal-500' },
  { icon: Sparkles, title: 'AI Interview Prep', desc: 'Generate interview questions, cover letters, and career suggestions with one click.', color: 'from-amber-500 to-orange-500' },
  { icon: Search, title: 'Advanced Search', desc: 'Find candidates by skills, experience, education, or any criteria in seconds.', color: 'from-pink-500 to-rose-500' },
  { icon: FileText, title: 'Export Reports', desc: 'Generate professional PDF reports, CSV, and Excel exports for stakeholders.', color: 'from-indigo-500 to-blue-600' },
];

const steps = [
  { num: '01', title: 'Upload Resumes', desc: 'Drag & drop PDF or DOCX resumes. Upload up to 10 files at once.', icon: Upload },
  { num: '02', title: 'Add Job Description', desc: 'Paste or upload the job description you want to match against.', icon: FileText },
  { num: '03', title: 'AI Analyzes & Ranks', desc: 'Gemini AI scores each resume and ranks candidates by job fit.', icon: Brain },
  { num: '04', title: 'Review & Shortlist', desc: 'View detailed analytics, compare candidates, and export reports.', icon: Award },
];

const stats = [
  { value: '95%', label: 'AI Accuracy', icon: Zap },
  { value: '10x', label: 'Faster Screening', icon: TrendingUp },
  { value: '50+', label: 'Data Points', icon: Star },
  { value: '∞', label: 'Candidates', icon: Users },
];

const faqs = [
  { q: 'What file formats are supported?', a: 'AI Resume Shortlister supports PDF and DOCX file formats. Each file can be up to 10MB in size, and you can upload up to 10 resumes at once.' },
  { q: 'How does the AI scoring work?', a: 'We use Google Gemini AI to analyze resume content across multiple dimensions: overall quality, ATS compatibility, grammar, formatting, and readability. Each dimension gets a score from 0-100.' },
  { q: 'Can I match resumes against specific job descriptions?', a: 'Yes! Create a job description by pasting text or uploading a PDF, then run AI matching to compare every resume against that job. You\'ll get skill match %, experience match %, and more.' },
  { q: 'Is my data secure?', a: 'All data is stored locally in your MongoDB database. No resume data is sent to third parties — only the text content is sent to Gemini AI for analysis.' },
  { q: 'What AI features are included?', a: 'Interview question generation, cover letter creation, best job role suggestion, keyword density analysis, skill gap analysis, career growth suggestions, and candidate strength radar charts.' },
];

const Home = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen">
      {/* Animated Background */}
      <div className="animated-bg" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold gradient-text">AI Resume Shortlister</span>
        </div>
        <Link to="/dashboard">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary text-sm flex items-center gap-2"
          >
            Open Dashboard <ArrowRight className="w-4 h-4" />
          </motion.button>
        </Link>
      </nav>

      {/* ─── Hero Section ─────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6 lg:px-12 text-center relative overflow-hidden">
        <motion.div {...fadeUp} className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-6"
          >
            <Sparkles className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium text-primary-500">Powered by Google Gemini AI</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl lg:text-7xl font-black leading-tight mb-6"
          >
            <span className="text-dark-900 dark:text-white">Find the </span>
            <span className="gradient-text">Perfect</span>
            <br />
            <span className="text-dark-900 dark:text-white">Candidate with </span>
            <span className="gradient-text">AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-dark-500 dark:text-dark-400 max-w-2xl mx-auto mb-10"
          >
            Upload resumes, paste job descriptions, and let AI rank your candidates instantly.
            Smart scoring, skill matching, and comprehensive analytics — all in one dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/upload">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary text-base px-8 py-3 flex items-center gap-2"
              >
                <Upload className="w-5 h-5" /> Upload Resumes
              </motion.button>
            </Link>
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-secondary text-base px-8 py-3 flex items-center gap-2"
              >
                View Dashboard <ChevronRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Floating decorative elements */}
        <motion.div
          animate={{ y: [-10, 10, -10], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-40 left-[10%] w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 backdrop-blur-sm border border-white/10 hidden lg:flex items-center justify-center"
        >
          <Brain className="w-8 h-8 text-primary-400" />
        </motion.div>
        <motion.div
          animate={{ y: [10, -10, 10], rotate: [0, -5, 5, 0] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          className="absolute top-60 right-[10%] w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500/20 to-success-400/20 backdrop-blur-sm border border-white/10 hidden lg:flex items-center justify-center"
        >
          <Sparkles className="w-7 h-7 text-accent-400" />
        </motion.div>
      </section>

      {/* ─── Features ─────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-12">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-6xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-dark-900 dark:text-white mb-4">
              Everything You Need to <span className="gradient-text">Hire Smarter</span>
            </h2>
            <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">
              A complete AI-powered toolkit for modern recruiters.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -5 }}
                className="glass-card p-6 group cursor-default"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-dark-800 dark:text-dark-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── How It Works ─────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-12 bg-dark-50/50 dark:bg-dark-900/50">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-5xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-dark-900 dark:text-white mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-dark-500 dark:text-dark-400">Four simple steps to find your ideal candidate.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="glass-card p-6 text-center relative"
              >
                <span className="text-5xl font-black text-primary-500/10 absolute top-3 right-4">{step.num}</span>
                <div className="w-14 h-14 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
                  <step.icon className="w-7 h-7 text-primary-500" />
                </div>
                <h3 className="font-bold text-dark-800 dark:text-dark-100 mb-2">{step.title}</h3>
                <p className="text-sm text-dark-500 dark:text-dark-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── Statistics ───────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-12">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-4xl mx-auto"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="glass-card p-6 text-center"
              >
                <stat.icon className="w-8 h-8 text-primary-500 mx-auto mb-3" />
                <p className="text-3xl font-black gradient-text mb-1">{stat.value}</p>
                <p className="text-sm text-dark-500 dark:text-dark-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-12 bg-dark-50/50 dark:bg-dark-900/50">
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-3xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-dark-900 dark:text-white mb-4">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="glass-card overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="font-semibold text-dark-800 dark:text-dark-100">{faq.q}</span>
                  <motion.div
                    animate={{ rotate: openFaq === i ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-dark-400" />
                  </motion.div>
                </button>
                <motion.div
                  initial={false}
                  animate={{
                    height: openFaq === i ? 'auto' : 0,
                    opacity: openFaq === i ? 1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-dark-500 dark:text-dark-400 leading-relaxed">
                    {faq.a}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── Footer ───────────────────────────────────────────── */}
      <footer className="py-12 px-6 lg:px-12 border-t border-dark-200 dark:border-dark-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-dark-700 dark:text-dark-300">AI Resume Shortlister</span>
          </div>
          <p className="text-sm text-dark-400">
            Built with React, Express, MongoDB & Google Gemini AI
          </p>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-success-500" />
            <span className="text-sm text-dark-500 dark:text-dark-400">Your data stays local</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
