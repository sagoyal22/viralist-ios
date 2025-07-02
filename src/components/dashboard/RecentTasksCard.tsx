
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  platform: string;
  reward_description: string;
  status: string;
}

interface RecentTasksCardProps {
  tasks: Task[];
  businessId: string;
}

const RecentTasksCard = ({ tasks, businessId }: RecentTasksCardProps) => {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Recent Tasks</CardTitle>
        <CardDescription>Your latest task activities</CardDescription>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-4">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-semibold">{task.title}</h4>
                  <p className="text-sm text-gray-600">{task.platform} • {task.reward_description}</p>
                </div>
                <Badge variant={task.status === 'live' ? 'default' : 'secondary'}>
                  {task.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">No Tasks Yet</h3>
            <p className="text-gray-600 mb-6">Create your first task to start working with influencers!</p>
            <Button asChild className="bg-gradient-primary hover:opacity-90">
              <Link to={`/business/${businessId}/create-task`}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Task
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentTasksCard;
