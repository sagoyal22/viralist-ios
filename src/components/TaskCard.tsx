import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Clock, Users, ExternalLink, Clapperboard, FileText, Music2 } from 'lucide-react';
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
  inspiration_links?: string[] | null;
  content_formats?: string[] | null;
}

interface TaskCardProps {
  task: Task;
}

const TaskCard = ({ task }: TaskCardProps) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const getExpiryBadge = () => {
    if (!task.expires_at) return null;
    const now = new Date();
    const expiry = new Date(task.expires_at);
    const daysLeft = differenceInDays(expiry, now);
    const hoursLeft = differenceInHours(expiry, now);

    if (hoursLeft <= 0) return null; // already expired, shouldn't be shown

    let label: string;
    let urgency: 'critical' | 'warning' | 'normal';

    if (hoursLeft < 24) {
      label = `${hoursLeft}h left`;
      urgency = 'critical';
    } else if (daysLeft <= 3) {
      label = `${daysLeft}d left`;
      urgency = 'critical';
    } else if (daysLeft <= 7) {
      label = `${daysLeft} days left`;
      urgency = 'warning';
    } else {
      label = `${daysLeft} days left`;
      urgency = 'normal';
    }

    const styles = {
      critical: 'bg-red-50 text-red-600 border-red-200',
      warning: 'bg-orange-50 text-orange-600 border-orange-200',
      normal: 'bg-purple-50 text-purple-600 border-purple-200',
    };

    return (
      <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${styles[urgency]}`}>
        <Clock className="w-2.5 h-2.5" />
        {label}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-7 border border-black/5 animate-fade-in" style={{
      boxShadow: '0px 4px 20px rgba(0,0,0,0.07)',
    }}>
      {/* Task title + expiry badge */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-base sm:text-lg font-semibold text-gray-900 leading-snug">
          {task.title}
        </p>
        {getExpiryBadge()}
      </div>

      {/* Reward — dominant focal point */}
      <p
        className="text-xl sm:text-2xl font-bold leading-tight mb-3"
        style={{
          background: 'linear-gradient(90deg, #8A5CF6, #EC4899, #F97316)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        {task.reward_description}
      </p>

      {/* Meta badges: platform + spots + repeatable + content formats */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-medium text-gray-400 capitalize">{task.platform}</span>
        <span className="text-gray-200">·</span>
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
          task.quantity <= 2
            ? 'bg-red-50 text-red-600 border-red-200'
            : task.quantity <= 5
            ? 'bg-orange-50 text-orange-600 border-orange-200'
            : 'bg-purple-50 text-purple-600 border-purple-200'
        }`}>
          <Users className="w-2.5 h-2.5" />
          {task.quantity} spot{task.quantity !== 1 ? 's' : ''} left
        </span>
        {task.content_formats && task.content_formats.map((fmt) => {
          const icon = fmt === 'Stories' ? <Clapperboard className="w-2.5 h-2.5" /> : fmt === 'Reels' ? <Music2 className="w-2.5 h-2.5" /> : <FileText className="w-2.5 h-2.5" />;
          return (
            <span key={fmt} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200">
              {icon}{fmt}
            </span>
          );
        })}
        {task.is_repeatable && (
          <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-purple-50 text-purple-500 border-purple-200">
            Repeatable
          </span>
        )}
      </div>

      {/* Description expandable */}
      <div className="mb-4">
        {/* Desktop: truncated with show more */}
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

        {/* Inspiration links — shown when expanded (both mobile & desktop) */}
        {expanded && task.inspiration_links && task.inspiration_links.length > 0 && (
          <div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/60 p-3 space-y-1.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-purple-500 mb-2">
              <Link2 className="w-3 h-3" />
              Inspiration
            </p>
            {task.inspiration_links.map((link, i) => (
              <a
                key={i}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[12px] text-purple-700 hover:text-pink-600 font-medium break-all transition-colors"
              >
                <span className="shrink-0 w-4 h-4 rounded-full bg-purple-100 flex items-center justify-center text-[9px] font-bold text-purple-500">{i + 1}</span>
                {link.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>
            ))}
          </div>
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
