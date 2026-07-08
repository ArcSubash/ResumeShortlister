/**
 * Badge — Colored badge for skills, tags, and status indicators
 */

const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const variants = {
    default: 'bg-primary-500/10 text-primary-500 border-primary-500/20',
    success: 'bg-success-500/10 text-success-500 border-success-500/20',
    warning: 'bg-warning-500/10 text-warning-500 border-warning-500/20',
    danger: 'bg-danger-500/10 text-danger-500 border-danger-500/20',
    accent: 'bg-accent-500/10 text-accent-500 border-accent-500/20',
    neutral: 'bg-dark-200 dark:bg-dark-700 text-dark-600 dark:text-dark-300 border-dark-300 dark:border-dark-600'
  };

  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5',
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1'
  };

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
