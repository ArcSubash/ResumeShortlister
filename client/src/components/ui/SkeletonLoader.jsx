/**
 * SkeletonLoader — Shimmer loading states
 */

const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const skeletons = Array.from({ length: count });

  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {skeletons.map((_, i) => (
          <div key={i} className="glass-card p-5">
            <div className="skeleton h-11 w-11 rounded-xl mb-4" />
            <div className="skeleton h-8 w-20 rounded mb-2" />
            <div className="skeleton h-4 w-28 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="glass-card p-5">
        <div className="skeleton h-5 w-40 rounded mb-5" />
        {skeletons.map((_, i) => (
          <div key={i} className="flex gap-4 mb-4">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
            <div className="skeleton h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="glass-card p-5">
        <div className="skeleton h-5 w-32 rounded mb-4" />
        <div className="skeleton h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (type === 'profile') {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="skeleton h-16 w-16 rounded-full" />
          <div className="flex-1">
            <div className="skeleton h-6 w-48 rounded mb-2" />
            <div className="skeleton h-4 w-32 rounded" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton h-4 w-full rounded" />
          ))}
        </div>
      </div>
    );
  }

  return null;
};

export default SkeletonLoader;
