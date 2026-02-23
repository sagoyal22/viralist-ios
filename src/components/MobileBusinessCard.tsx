import { Badge } from '@/components/ui/badge';
import { MapPin, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRewardDisplay } from '@/utils/rewardDisplay';

interface MobileBusinessCardProps {
  business: any;
}

const MobileBusinessCard = ({ business }: MobileBusinessCardProps) => {
  const navigate = useNavigate();
  const taskCount = business.tasks?.length || 0;

  return (
    <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-purple-500/[0.06] via-pink-500/[0.04] to-orange-500/[0.06] border border-purple-200/40 shadow-sm">
      {/* Business Header Row */}
      <div className="flex items-center gap-3 p-3.5">
        {/* Logo */}
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 flex-shrink-0 border border-purple-200/50">
          {business.logo_url ? (
            <img
              src={business.logo_url}
              alt={business.business_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-xl font-bold text-purple-600">
                {business.business_name.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Business Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bricolage font-bold text-[15px] text-gray-900 truncate leading-tight">
            {business.business_name}
          </h3>
          <div className="flex items-center gap-1 text-gray-500 mt-0.5">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="text-xs truncate">{business.location}</span>
          </div>
        </div>

        {/* Industry Badge */}
        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0">
          {business.industry}
        </Badge>
      </div>

      {/* Tasks List */}
      {taskCount > 0 && (
        <div className="px-3.5 pb-3">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1.5 px-0.5">
            {taskCount} Active Task{taskCount !== 1 ? 's' : ''}
          </p>
          <div className="space-y-1.5">
            {business.tasks.slice(0, 3).map((task: any) => (
              <button
                key={task.id}
                onClick={() => navigate(`/tasks/${task.id}/submit`)}
                className="w-full flex items-center justify-between gap-2 bg-white/80 hover:bg-white rounded-xl px-3 py-2.5 transition-all duration-150 active:scale-[0.98] border border-purple-100/50 group"
              >
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-purple-700 transition-colors">
                    {task.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatRewardDisplay(task)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-500 flex-shrink-0 transition-colors" />
              </button>
            ))}
            {taskCount > 3 && (
              <p className="text-xs text-purple-500 font-medium text-center pt-1">
                +{taskCount - 3} more task{taskCount - 3 !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileBusinessCard;
