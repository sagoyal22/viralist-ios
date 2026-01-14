import { RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

const PullToRefresh = ({ onRefresh, children }: PullToRefreshProps) => {
  const { pullDistance, progress, isRefreshing } = usePullToRefresh({
    onRefresh,
    threshold: 80,
  });

  return (
    <div className="relative">
      {/* Pull indicator */}
      <div 
        className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center pointer-events-none transition-opacity duration-200"
        style={{
          height: `${pullDistance}px`,
          opacity: progress > 0.1 ? 1 : 0,
        }}
      >
        <div 
          className={`w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center border border-gray-200 transition-all duration-300 ${isRefreshing ? 'animate-pulse' : ''}`}
          style={{
            transform: `scale(${0.5 + progress * 0.5}) rotate(${progress * 360}deg)`,
          }}
        >
          <RefreshCw 
            className={`w-5 h-5 text-purple-500 ${isRefreshing ? 'animate-spin' : ''}`}
          />
        </div>
      </div>
      
      {/* Content wrapper */}
      <div
        style={{
          transform: pullDistance > 0 ? `translateY(${pullDistance * 0.5}px)` : 'none',
          transition: pullDistance === 0 ? 'transform 0.3s ease-out' : 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default PullToRefresh;
