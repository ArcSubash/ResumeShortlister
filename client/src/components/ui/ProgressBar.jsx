/**
 * ProgressBar — Animated horizontal progress bar
 */

import { motion } from 'framer-motion';
import { getScoreColor } from '../../utils/helpers';

const ProgressBar = ({ value = 0, label = '', showValue = true, height = 8, className = '' }) => {
  const color = getScoreColor(value);

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-xs font-medium text-dark-600 dark:text-dark-400">{label}</span>}
          {showValue && <span className="text-xs font-bold" style={{ color }}>{value}%</span>}
        </div>
      )}
      <div className="w-full bg-dark-200 dark:bg-dark-700 rounded-full overflow-hidden" style={{ height }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}, ${color}dd)` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
