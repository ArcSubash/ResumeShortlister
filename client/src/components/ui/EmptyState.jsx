/**
 * EmptyState — Beautiful empty state with icon and action button
 */

import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon = Inbox, title, description, action, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 px-6"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 flex items-center justify-center mb-5"
      >
        <Icon className="w-10 h-10 text-primary-400" />
      </motion.div>
      <h3 className="text-lg font-semibold text-dark-700 dark:text-dark-200 mb-2">
        {title || 'No data found'}
      </h3>
      <p className="text-sm text-dark-400 dark:text-dark-500 text-center max-w-sm mb-6">
        {description || 'Start by uploading resumes or creating a job description.'}
      </p>
      {action && (
        <button onClick={onAction} className="btn-primary text-sm">
          {action}
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
