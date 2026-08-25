import { Button } from '@/components/ui/button';
import { Clock, Users, Clapperboard, FileText, Music2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { differenceInDays, differenceInHours } from 'date-fns';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  reward_description: string;
  platform: string;
  quantity: number;
  is_repeatable: boolean;
  expires_at?: string | null;
  inspiration_links?: string[] | null;
  content_formats?: string[] | null;
}

interface TaskCardProps {
  task: Task;
}

const TaskCard = ({ task }: TaskCardProps) => {
  const navigate = useNavigate();
  const [approvedCount, setApprovedCount] = useState(0);

  useEffect(() => {
    const loadApprovedCount = async () => {
      const { count, error } = await supabase
        .from('task_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('task_id', task.id)
        .eq('status', 'approved');

      if (error) {
        console.error('Failed to count approved submissions:', error);
        return;
      }

      setApprovedCount(count ?? 0);
    };

    loadApprovedCount();
  }, [task.id]);

  const remainingSpots = Math.max(
    task.quantity - approvedCount,
    0
  );

  console.log("TASK AVAILABILITY DEBUG", {
    id: task.id,
    title: task.title,
    quantity: task.quantity,
    approvedCount,
    remainingSpots,
  });

  const getExpiryInfo = () => {
    if (!task.expires_at) return null;
    const now = new Date();
    const expiry = new Date(task.expires_at);
    const hoursLeft = differenceInHours(expiry, now);
    const daysLeft = differenceInDays(expiry, now);
    if (hoursLeft <= 0) return null;

    if (hoursLeft < 24) return { label: `${hoursLeft}h left`, urgency: 'critical' as const };
    if (daysLeft <= 3) return { label: `${daysLeft}d left`, urgency: 'critical' as const };
    if (daysLeft <= 7) return { label: `${daysLeft} days left`, urgency: 'warning' as const };
    return { label: `${daysLeft} days left`, urgency: 'normal' as const };
  };

  const expiry = getExpiryInfo();

  const spotsUrgency =
  remainingSpots <= 2
    ? 'critical'
    : remainingSpots <= 5
    ? 'warning'
    : 'normal';

  const urgencyStyles = {
    critical: 'bg-red-50 text-red-500 border-red-200',
    warning: 'bg-orange-50 text-orange-500 border-orange-200',
    normal: 'bg-purple-50/70 text-purple-500 border-purple-200/70',
  };

  const platformLabel = task.platform.charAt(0).toUpperCase() + task.platform.slice(1);

  return (
    <div
      className="group relative bg-white rounded-3xl overflow-hidden animate-fade-in cursor-pointer"
      style={{
        boxShadow: '0 2px 16px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
      }}

      onClick={() => {
        if (remainingSpots > 0) {
          navigate(`/tasks/${task.id}/submit`);
        }
      }}

    >
      {/* Gradient accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: 'linear-gradient(90deg, #8A5CF6, #EC4899, #F97316)' }}
      />

      <div className="px-6 pt-6 pb-5">
        {/* TOP ROW — title + expiry */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-[19px] font-medium text-muted-foreground leading-tight flex-1 min-w-0 truncate">
            {task.title}
          </p>
          {expiry && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${urgencyStyles[expiry.urgency]}`}
            >
              <Clock className="w-2.5 h-2.5" />
              {expiry.label}
            </span>
          )}
        </div>

        {/* REWARD — primary visual focus */}
        <p
          className="leading-tight mb-5"
          style={{
            fontSize: '19px',
            fontWeight: 600,
            color: '#111827',
          }}
        >
          {task.reward_description}
        </p>

        {/* CHIPS ROW — platform + formats + spots */}
        <div className="flex flex-wrap items-center gap-1.5 mb-5">
          {/* Platform */}
          <span className="text-[12px] font-medium text-muted-foreground/70 pr-1">
            {platformLabel}
          </span>

          {/* Content format chips */}
          {task.content_formats?.map((fmt) => {
            const icon =
              fmt === 'Stories' ? (
                <Clapperboard className="w-3 h-3" />
              ) : fmt === 'Reels' ? (
                <Music2 className="w-3 h-3" />
              ) : (
                <FileText className="w-3 h-3" />
              );
            return (
              <span
                key={fmt}
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-secondary/50 text-secondary-foreground border-border/50"
              >
                {icon}
                {fmt}
              </span>
            );
          })}

          {/* Spots left chip */}
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${urgencyStyles[spotsUrgency]}`}
          >
            <Users className="w-3 h-3" />
            {remainingSpots} spot{remainingSpots !== 1 ? 's' : ''} left
          </span>

          {task.is_repeatable && (
            <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-purple-50/70 text-purple-500 border-purple-200/70">
              Repeatable
            </span>
          )}
        </div>

        {/* CTA BUTTON */}
        <Button
              disabled={remainingSpots === 0}
              onClick={(e) => {
                e.stopPropagation();

                if (remainingSpots > 0) {
                  navigate(`/tasks/${task.id}/submit`);
                }
              }}
              className="w-full rounded-2xl text-[14px] font-bold py-3 h-auto transition-all duration-200 active:scale-[0.98] group-hover:shadow-lg group-hover:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background:
                  remainingSpots === 0
                    ? '#9CA3AF'
                    : 'linear-gradient(90deg, #8A5CF6, #EC4899, #F97316)',
                color: '#fff',
                border: 'none',
              }}
            >
              {remainingSpots === 0 ? 'Task Full' : 'Start Task'}
      </Button>
      </div>
    </div>
  );
};

export default TaskCard;
