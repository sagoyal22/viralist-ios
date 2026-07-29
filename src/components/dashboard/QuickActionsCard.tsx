import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Settings, Eye, Gift, Users, Ticket, Rocket } from 'lucide-react';

interface QuickActionsCardProps {
  businessId: string;
  canManageStaff?: boolean;
}

const QuickActionsCard = ({ businessId, canManageStaff = true }: QuickActionsCardProps) => {
  return (
    <Card className="rounded-2xl border border-black/10 bg-white shadow-md transition-all">
      <CardHeader>
        <CardTitle className="text-black font-bold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button 
          asChild 
          size="lg"
          className="w-full rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
        >
          <Link to={`/business/${businessId}/create-task`}>
            <Plus className="w-4 h-4 mr-2" />
            Create New Campaign
          </Link>
        </Button>
        <Button 
          asChild 
          size="lg"
          variant="outline"
          className="w-full rounded-full font-bold border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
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
          className="w-full rounded-full font-bold border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
        >
          <Link to={`/business/${businessId}/tasks-manage`}>
            <Settings className="w-4 h-4 mr-2" />
            Manage Campaigns
          </Link>
        </Button>
        <Button 
          asChild 
          size="lg"
          variant="outline"
          className="w-full rounded-full font-bold border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
        >
          <Link to={`/business/${businessId}/redeem`}>
            <Gift className="w-4 h-4 mr-2" />
            Redeem Rewards
          </Link>
        </Button>
        {canManageStaff && (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full rounded-full font-bold border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
          >
            <Link to={`/business/${businessId}/staff`}>
              <Users className="w-4 h-4 mr-2" />
              Manage Staff
            </Link>
          </Button>
        )}
        <Button
          asChild 
          size="lg"
          variant="outline"
          className="w-full rounded-full font-bold border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
        >
          <Link to="/get-started">
            <Rocket className="w-4 h-4 mr-2" />
            Get Started
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActionsCard;
