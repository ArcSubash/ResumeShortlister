/**
 * App Component
 * 
 * React Router setup with all page routes.
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Jobs from './pages/Jobs';
import Shortlist from './pages/Shortlist';
import CandidateDetail from './pages/CandidateDetail';
import Analytics from './pages/Analytics';
import Search from './pages/Search';

const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Landing Page (no sidebar) */}
          <Route path="/" element={<Home />} />

          {/* Dashboard Pages (with sidebar layout) */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/shortlist" element={<Shortlist />} />
            <Route path="/candidates/:id" element={<CandidateDetail />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/search" element={<Search />} />
          </Route>
        </Routes>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--toast-bg, #1e293b)',
              color: 'var(--toast-text, #f1f5f9)',
              borderRadius: '12px',
              fontSize: '14px',
              border: '1px solid rgba(99, 102, 241, 0.1)',
              backdropFilter: 'blur(10px)',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
          }}
        />
      </Router>
    </ThemeProvider>
  );
};

export default App;
