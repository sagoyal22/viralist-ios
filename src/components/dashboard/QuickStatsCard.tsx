
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface QuickStatsCardProps {
  activeTasks: number;
  totalTasks: number;
  isActive: boolean;
}

const QuickStatsCard = ({ activeTasks, totalTasks, isActive }: QuickStatsCardProps) => {
  return (
    <Card className="rounded-2xl border border-black/10 bg-white shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-black font-bold">Quick Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-gray-600">Active Campaigns</span>
          </div>
          <span className="font-bold text-lg text-black">{activeTasks}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Total Campaigns</span>
          <span className="font-bold text-lg text-black">{totalTasks}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Status</span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            isActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {isActive ? 'Active' : 'Paused'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickStatsCard;
