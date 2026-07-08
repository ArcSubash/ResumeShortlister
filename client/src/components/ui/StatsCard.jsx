/**
 * StatsCard — Animated stat card with icon, value, label, and trend
 */

import { motion } from 'framer-motion';

const StatsCard = ({ icon: Icon, label, value, trend, color = 'primary', delay = 0 }) => {
  const colorMap = {
    primary: 'from-primary-500 to-primary-600',
    accent: 'from-accent-500 to-accent-600',
    success: 'from-success-400 to-success-500',
    warning: 'from-warning-400 to-warning-500',
    danger: 'from-danger-400 to-danger-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
            trend > 0 ? 'bg-success-500/10 text-success-500' : 'bg-danger-500/10 text-danger-500'
          }`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-dark-900 dark:text-white">{value}</p>
        <p className="text-sm text-dark-500 dark:text-dark-400 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
};

export default StatsCard;
