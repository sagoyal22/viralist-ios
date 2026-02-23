import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Users, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  reward_description: string;
  platform: string;
  quantity: number;
  is_repeatable: boolean;
}

interface TaskCardProps {
  task: Task;
}

const TaskCard = ({ task }: TaskCardProps) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl p-5 animate-fade-in" style={{
      boxShadow: '0px 8px 24px rgba(0,0,0,0.08)',
    }}>
      {/* Title */}
      <h3 className="text-base sm:text-lg font-bold leading-snug" style={{ color: '#2A2A2A' }}>
        {task.title}
      </h3>

      {/* Desktop description */}
      <p className="mt-1.5 text-sm leading-relaxed text-gray-500 hidden md:block">
        {expanded ? (
          <>
            {task.description}{' '}
            <button onClick={() => setExpanded(false)} className="font-medium hover:opacity-70" style={{ color: '#8A5CF6' }}>
              show less
            </button>
          </>
        ) : task.description.length > 60 ? (
          <>
            {task.description.slice(0, 60)}...{' '}
            <button onClick={() => setExpanded(true)} className="font-medium hover:opacity-70" style={{ color: '#8A5CF6' }}>
              more
            </button>
          </>
        ) : (
          task.description
        )}
      </p>

      {/* Mobile expandable description */}
      {expanded && (
        <p className="mt-1.5 text-[13px] leading-relaxed text-gray-500 md:hidden">
          {task.description}
        </p>
      )}

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <span className="text-xs font-medium px-3 py-1 rounded-full" style={{
          backgroundColor: 'rgba(123, 92, 201, 0.08)',
          color: '#7B5CC9',
        }}>
          {task.reward_description}
        </span>
        <span className="text-xs font-medium px-3 py-1 rounded-full capitalize" style={{
          backgroundColor: 'rgba(246, 165, 192, 0.15)',
          color: '#7B5CC9',
        }}>
          {task.platform}
        </span>
        {task.is_repeatable && (
          <span className="text-xs font-medium px-3 py-1 rounded-full hidden md:inline-block" style={{
            backgroundColor: 'rgba(123, 92, 201, 0.08)',
            color: '#7B5CC9',
          }}>
            Repeatable
          </span>
        )}
      </div>

      {/* Limit + Details toggle */}
      <div className="flex items-center justify-between mt-3 mb-3">
        <div className="flex items-center text-xs text-gray-400">
          <Users className="w-3.5 h-3.5 mr-1.5" />
          <span>Limit: {task.quantity}</span>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="md:hidden flex items-center gap-1 text-xs font-medium active:opacity-70"
          style={{ color: '#8A5CF6' }}
        >
          {expanded ? 'Hide' : 'Details'}
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Apply Button */}
      <Button
        onClick={() => navigate(`/tasks/${task.id}/submit`)}
        variant="outline"
        className="w-full rounded-full text-sm font-medium py-2.5 transition-all duration-200 hover:text-white"
        style={{
          borderColor: '#8A5CF6',
          color: '#8A5CF6',
          borderWidth: '2px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#8A5CF6';
          e.currentTarget.style.color = '#fff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = '#8A5CF6';
        }}
      >
        Apply Now
      </Button>
    </div>
  );
};

export default TaskCard;
