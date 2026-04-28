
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
    <Card className="rounded-2xl border border-black/10 bg-white shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-black font-bold">Recent Campaigns</CardTitle>
        <CardDescription className="text-gray-600">Your latest campaign activities</CardDescription>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-4">
            {tasks.slice(0, 5).map((task) => (
              <div 
                key={task.id} 
                className="p-4 border border-gray-200 rounded-2xl bg-white hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-black mb-1">{task.title}</h4>
                    <p className="text-sm text-gray-600">
                      <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium mr-2">
                        {task.platform}
                      </span>
                      {task.reward_description}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ml-4 ${
                    task.status === 'live' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-xl font-bold text-black mb-4">No Campaigns Yet</h3>
            <p className="text-gray-600 mb-6">Create your first campaign to start working with influencers!</p>
            <Button 
              asChild 
              className="rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white px-8"
            >
              <Link to={`/business/${businessId}/create-task`}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Campaign
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentTasksCard;
