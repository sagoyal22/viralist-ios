
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BarChart3, Eye } from 'lucide-react';

interface DashboardHeaderProps {
  businessName: string;
  location: string;
  businessId: string;
}

const DashboardHeader = ({ businessName, location, businessId }: DashboardHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold text-gradient">{businessName}</h1>
        <p className="text-gray-600">{location}</p>
      </div>
      <div className="flex space-x-2">
        <Button 
          asChild 
          size="lg"
          className="border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
        >
          <Link to={`/qr/${businessId}`}>
            <Eye className="w-4 h-4 mr-2" />
            Preview Page
          </Link>
        </Button>
        <Button 
          asChild 
          size="lg"
          className="border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
        >
          <Link to={`/business/${businessId}/analytics`}>
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
