import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
    <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in rounded-2xl md:rounded-2xl rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 md:bg-gradient-to-br md:from-purple-500 md:via-pink-500 md:to-orange-400 text-white max-md:shadow-md max-md:from-purple-500/85 max-md:via-pink-500/85 max-md:to-orange-400/85">
      <CardHeader className="pb-3 px-4 sm:px-6 max-md:pb-2 max-md:pt-3.5">
        <CardTitle className="text-base sm:text-lg leading-snug text-white max-md:text-[15px] max-md:line-clamp-2">
          {task.title}
        </CardTitle>

        {/* Desktop: inline more/less */}
        <CardDescription className="mt-1.5 text-sm leading-relaxed text-white/80 hidden md:block">
          {expanded ? (
            <>
              {task.description}{' '}
              <button onClick={() => setExpanded(false)} className="text-white font-medium hover:underline">
                show less
              </button>
            </>
          ) : task.description.length > 60 ? (
            <>
              {task.description.slice(0, 60)}...{' '}
              <button onClick={() => setExpanded(true)} className="text-white font-medium hover:underline">
                more
              </button>
            </>
          ) : (
            task.description
          )}
        </CardDescription>

        {/* Mobile: expandable details */}
        {expanded && (
          <CardDescription className="mt-1.5 text-[13px] leading-relaxed text-white/80 md:hidden">
            {task.description}
          </CardDescription>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-3 max-md:mt-2 max-md:gap-1.5 max-md:flex-nowrap max-md:overflow-hidden">
          <Badge className="bg-white/20 text-white border-white/30 text-xs px-2.5 py-0.5 font-medium max-md:text-[11px] max-md:px-2 max-md:py-0 max-md:truncate max-md:max-w-[140px]">
            {task.reward_description}
          </Badge>
          <Badge className="capitalize text-xs bg-white/20 text-white border-white/30 max-md:text-[11px] max-md:px-2 max-md:py-0">{task.platform}</Badge>
          {task.is_repeatable && (
            <Badge className="text-xs bg-white/20 text-white border-white/30 max-md:text-[11px] max-md:px-2 max-md:py-0 max-md:hidden">Repeatable</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="px-4 sm:px-6 pb-4 max-md:pb-3 max-md:pt-0">
        <div className="flex items-center justify-between max-md:mb-2 mb-3">
          <div className="flex items-center text-xs text-white/70">
            <Users className="w-3.5 h-3.5 mr-1.5 max-md:w-3 max-md:h-3" />
            <span className="max-md:text-[11px]">Limit: {task.quantity}</span>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="md:hidden flex items-center gap-1 text-[12px] text-white/80 font-medium active:opacity-70"
          >
            {expanded ? 'Hide' : 'Details'}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <Button
          onClick={() => navigate(`/tasks/${task.id}/submit`)}
          className="w-full bg-white text-purple-600 hover:bg-white/90 font-medium rounded-full text-sm py-2.5 max-md:py-2 max-md:text-[13px] max-md:h-9"
        >
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
};

export default TaskCard;
