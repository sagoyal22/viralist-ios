
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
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
    <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-white">
      <CardHeader className="pb-3 px-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg leading-snug text-white">
          {task.title}
        </CardTitle>
        <CardDescription className="mt-1.5 text-sm leading-relaxed text-white/80">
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
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <Badge className="bg-white/20 text-white border-white/30 text-xs px-2.5 py-0.5 font-medium">
            {task.reward_description}
          </Badge>
          <Badge className="capitalize text-xs bg-white/20 text-white border-white/30">{task.platform}</Badge>
          {task.is_repeatable && (
            <Badge className="text-xs bg-white/20 text-white border-white/30">Repeatable</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="px-4 sm:px-6 pb-4">
        <div className="flex items-center text-xs text-white/70 mb-3">
          <Users className="w-3.5 h-3.5 mr-1.5" />
          <span>Limit: {task.quantity}</span>
        </div>

        <Button
          onClick={() => navigate(`/tasks/${task.id}/submit`)}
          className="w-full bg-white text-purple-600 hover:bg-white/90 font-medium rounded-full text-sm py-2.5"
        >
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
};

export default TaskCard;
