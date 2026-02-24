
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface Business {
  business_name: string;
  location: string;
  logo_url?: string;
}

interface BusinessHeaderProps {
  business: Business;
  onBack: () => void;
}

const BusinessHeader = ({ business, onBack }: BusinessHeaderProps) => {
  return (
    <div className="mb-8">
        <Button 
        variant="ghost" 
        onClick={onBack}
        className="p-2 mb-4 hover:bg-purple-50"
      >
        <ArrowLeft className="w-5 h-5 mr-1 text-purple-600" />
        <span className="text-sm bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent font-semibold">Back</span>
      </Button>
      <div className="flex items-center space-x-4">
        {business.logo_url && (
          <img 
            src={business.logo_url} 
            alt={business.business_name} 
            className="w-12 h-12 object-contain rounded-lg"
          />
        )}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 bg-clip-text text-transparent">{business.business_name}</h1>
          <p className="text-sm text-gray-600">{business.location}</p>
        </div>
      </div>
    </div>
  );
};

export default BusinessHeader;
