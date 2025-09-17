
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Instagram, Music, DollarSign, Users } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  reward_description: string;
  platform: string;
  quantity: number;
  is_repeatable: boolean;
  current_submissions?: number;
}

interface TaskCardProps {
  task: Task;
  onStartTask: (taskId: string) => void;
  isSelected: boolean;
  children?: React.ReactNode;
}

const TaskCard = ({ task, onStartTask, isSelected, children }: TaskCardProps) => {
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
            <CardTitle className="flex items-center space-x-3">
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
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>
                {task.current_submissions !== undefined 
                  ? `Claimed ${task.current_submissions}/${task.quantity}`
                  : `Limit: ${task.quantity}`
                }
              </span>
            </div>
            {task.is_repeatable && (
              <Badge variant="secondary">Repeatable</Badge>
            )}
          </div>
        </div>

        {isSelected ? (
          children
        ) : (
          <Button
            onClick={() => onStartTask(task.id)}
            className="w-full bg-gradient-primary hover:opacity-90"
          >
            Complete This Task
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default TaskCard;
