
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
    <div className="flex items-center space-x-4 mb-8">
      <Button 
        variant="ghost" 
        onClick={onBack}
        className="p-2"
      >
        <ArrowLeft className="w-5 h-5" />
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
          <h1 className="text-3xl font-bold text-gradient">{business.business_name}</h1>
          <p className="text-gray-600">{business.location}</p>
        </div>
      </div>
    </div>
  );
};

export default BusinessHeader;
