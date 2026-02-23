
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
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center space-x-3 text-base sm:text-lg">
              {getPlatformIcon(task.platform)}
              <span>{task.title}</span>
            </CardTitle>
            <CardDescription className="mt-2">
              {task.description}
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge className="bg-green-100 text-green-800 text-sm px-3 py-1 font-medium">
              {task.reward_description}
            </Badge>
            <Badge className="mt-2 capitalize">
              {task.platform}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>Limit: {task.quantity}</span>
            </div>
            {task.is_repeatable && (
              <Badge variant="secondary">Repeatable</Badge>
            )}
          </div>
        </div>

        <Button
          onClick={() => navigate(`/tasks/${task.id}/submit`)}
          className="w-full bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium rounded-full"
        >
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
};

export default TaskCard;
