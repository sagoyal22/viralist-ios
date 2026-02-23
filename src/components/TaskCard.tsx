
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Instagram, Music, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRewardDisplay } from '@/utils/rewardDisplay';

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

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-5 h-5" />;
      case 'tiktok':
        return <Music className="w-5 h-5" />;
      default:
        return null;
    }
  };

  return (
    <Card className="overflow-hidden border border-border/50 shadow-sm">
      <CardHeader className="pb-3 px-4 sm:px-6">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg leading-snug">
          {getPlatformIcon(task.platform)}
          <span>{task.title}</span>
        </CardTitle>
        <CardDescription className="mt-1.5 text-sm leading-relaxed">
          {task.description}
        </CardDescription>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <Badge className="bg-green-100 text-green-800 text-xs px-2.5 py-0.5 font-medium">
            {task.reward_description}
          </Badge>
          <Badge className="capitalize text-xs">{task.platform}</Badge>
          {task.is_repeatable && (
            <Badge variant="secondary" className="text-xs">Repeatable</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="px-4 sm:px-6 pb-4">
        <div className="flex items-center text-xs text-muted-foreground mb-3">
          <Users className="w-3.5 h-3.5 mr-1.5" />
          <span>Limit: {task.quantity}</span>
        </div>

        <Button
          onClick={() => navigate(`/tasks/${task.id}/submit`)}
          className="w-full bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium rounded-full text-sm py-2.5"
        >
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
};

export default TaskCard;
