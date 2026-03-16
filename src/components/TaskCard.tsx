import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { linkifyText } from '@/utils/linkifyText';
import { differenceInDays, differenceInHours } from 'date-fns';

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
}

interface TaskCardProps {
  task: Task;
}

const TaskCard = ({ task }: TaskCardProps) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl p-7 border border-black/5 animate-fade-in" style={{
      boxShadow: '0px 4px 20px rgba(0,0,0,0.07)',
    }}>
      {/* Task title — small, subtle */}
      <p className="text-base sm:text-lg font-semibold text-gray-900 leading-snug mb-3">
        {task.title}
      </p>

      {/* Reward — dominant focal point */}
      <p
        className="text-xl sm:text-2xl font-bold leading-tight mb-1"
        style={{
          background: 'linear-gradient(90deg, #8A5CF6, #EC4899, #F97316)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        {task.reward_description}
      </p>

      {/* Meta: platform + spots */}
      <p className="text-sm text-gray-400 font-medium capitalize mb-3">
        {task.platform} • {task.quantity} spot{task.quantity !== 1 ? 's' : ''} left
        {task.is_repeatable && <span className="ml-2 text-purple-400">· Repeatable</span>}
      </p>

      {/* Description expandable */}
      <div className="mb-4">
        {/* Desktop */}
        <p className="text-sm leading-relaxed text-gray-500 hidden md:block">
          {expanded ? (
            <>
              {linkifyText(task.description)}{' '}
              <button onClick={() => setExpanded(false)} className="font-medium hover:opacity-70" style={{ color: '#8A5CF6' }}>
                show less
              </button>
            </>
          ) : task.description.length > 80 ? (
            <>
              {linkifyText(task.description.slice(0, 80))}...{' '}
              <button onClick={() => setExpanded(true)} className="font-medium hover:opacity-70" style={{ color: '#8A5CF6' }}>
                more
              </button>
            </>
          ) : (
            linkifyText(task.description)
          )}
        </p>

        {/* Mobile toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="md:hidden flex items-center gap-1 text-xs font-medium active:opacity-70"
          style={{ color: '#8A5CF6' }}
        >
          {expanded ? 'Hide details' : 'Show details'}
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {expanded && (
          <p className="mt-2 text-[13px] leading-relaxed text-gray-500 md:hidden">
            {linkifyText(task.description)}
          </p>
        )}
      </div>

      {/* CTA */}
      <Button
        onClick={() => navigate(`/tasks/${task.id}/submit`)}
        className="w-full rounded-full text-sm font-semibold py-2.5 transition-all duration-200 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-md shadow-purple-500/20"
      >
        Claim Reward
      </Button>
    </div>
  );
};

export default TaskCard;
