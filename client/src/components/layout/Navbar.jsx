/**
 * Navbar Component
 * 
 * Top navigation bar with search and dark mode toggle.
 */

import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/upload': 'Upload Resumes',
  '/jobs': 'Job Descriptions',
  '/shortlist': 'Shortlist',
  '/analytics': 'Analytics',
  '/ai-tools': 'AI Tools',
  '/search': 'Search',
};

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] ||
    (location.pathname.startsWith('/candidates/') ? 'Candidate Details' : 'AI Resume Shortlister');

  return (
    <header className="glass sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b border-white/10">
      {/* Page Title */}
      <motion.h2
        key={pageTitle}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-lg font-bold text-dark-800 dark:text-dark-100"
      >
        {pageTitle}
      </motion.h2>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center text-dark-500 hover:text-primary-500 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
        </button>

        {/* Theme Toggle */}
        <motion.button
          whileTap={{ scale: 0.9, rotate: 180 }}
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center text-dark-500 hover:text-primary-500 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold">
          R
        </div>
      </div>
    </header>
  );
};

export default Navbar;
