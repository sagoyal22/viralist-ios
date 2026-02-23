
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, ExternalLink, Instagram, Facebook, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Business {
  id: string;
  business_name: string;
  description: string;
  location: string;
  industry: string;
  logo_url: string;
  social_links: {
    instagram?: string;
    facebook?: string;
    website?: string;
  };
}

interface BusinessCardProps {
  business: Business;
  tasks?: any[];
}

const BusinessCard = ({ business, tasks = [] }: BusinessCardProps) => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start space-x-4">
          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
            {business.logo_url ? (
              <img 
                src={business.logo_url} 
                alt={business.business_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-gradient-primary rounded text-white flex items-center justify-center text-sm font-bold">
                {business.business_name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg">{business.business_name}</CardTitle>
            <div className="flex items-center space-x-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {business.industry}
              </Badge>
              <div className="flex items-center text-gray-500 text-sm">
                <MapPin className="w-3 h-3 mr-1" />
                {business.location}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <CardDescription className="mb-4">
          {business.description}
        </CardDescription>

        {/* Social Links */}
        {(business.social_links?.instagram || business.social_links?.facebook || business.social_links?.website) && (
          <div className="flex items-center space-x-2 mb-4">
            {business.social_links.instagram && (
              <Button
                variant="ghost"
                size="sm"
                className="p-2"
                onClick={() => window.open(business.social_links.instagram, '_blank')}
              >
                <Instagram className="w-4 h-4" />
              </Button>
            )}
            {business.social_links.facebook && (
              <Button
                variant="ghost"
                size="sm"
                className="p-2"
                onClick={() => window.open(business.social_links.facebook, '_blank')}
              >
                <Facebook className="w-4 h-4" />
              </Button>
            )}
            {business.social_links.website && (
              <Button
                variant="ghost"
                size="sm"
                className="p-2"
                onClick={() => window.open(business.social_links.website, '_blank')}
              >
                <Globe className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}

        {/* Tasks Section */}
        {tasks.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${business.id}/tasks`)}
            className="w-full justify-between p-2"
          >
            <span className="text-sm font-medium">
              {tasks.length} Active Task{tasks.length !== 1 ? 's' : ''}
            </span>
            <ExternalLink className="w-4 h-4" />
          </Button>
        )}

        {tasks.length === 0 && (
          <div className="text-center py-4 text-gray-500 text-sm">
            No active tasks available
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BusinessCard;
