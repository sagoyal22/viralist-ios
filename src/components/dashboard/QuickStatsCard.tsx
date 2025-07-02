
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface QuickStatsCardProps {
  activeTasks: number;
  totalTasks: number;
  isActive: boolean;
}

const QuickStatsCard = ({ activeTasks, totalTasks, isActive }: QuickStatsCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between">
          <span>Active Tasks</span>
          <Badge variant="secondary">{activeTasks}</Badge>
        </div>
        <div className="flex justify-between">
          <span>Total Tasks</span>
          <Badge variant="outline">{totalTasks}</Badge>
        </div>
        <div className="flex justify-between">
          <span>Status</span>
          <Badge className={isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickStatsCard;
