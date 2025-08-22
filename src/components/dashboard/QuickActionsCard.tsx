
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Settings, Eye } from 'lucide-react';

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
        <Button 
          asChild 
          size="lg"
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
        >
          <Link to={`/business/${businessId}/create-task`}>
            <Plus className="w-4 h-4 mr-2" />
            Create New Task
          </Link>
        </Button>
        <Button 
          asChild 
          size="lg"
          variant="outline"
          className="w-full border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
        >
          <Link to={`/business/${businessId}/preview`}>
            <Eye className="w-4 h-4 mr-2" />
            Preview & Edit Logo
          </Link>
        </Button>
        <Button 
          asChild 
          size="lg"
          variant="outline"
          className="w-full border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
        >
          <Link to={`/business/${businessId}/tasks-manage`}>
            <Settings className="w-4 h-4 mr-2" />
            Manage Tasks
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActionsCard;
