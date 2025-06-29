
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
  platform: string;
  quantity: number;
  is_repeatable: boolean;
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
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-2xl font-bold text-green-600">
                ${task.reward}
              </span>
            </div>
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
              <span>Limit: {task.quantity}</span>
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
