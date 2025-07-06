
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Settings } from 'lucide-react';

interface QuickActionsCardProps {
  businessId: string;
}

const QuickActionsCard = ({ businessId }: QuickActionsCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button asChild className="w-full bg-gradient-primary text-white hover:opacity-90">
          <Link to={`/business/${businessId}/create-task`}>
            <Plus className="w-4 h-4 mr-2" />
            Create New Task
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link to={`/business/${businessId}/manage-tasks`}>
            <Settings className="w-4 h-4 mr-2" />
            Manage Tasks
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActionsCard;
