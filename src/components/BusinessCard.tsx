
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, ExternalLink, Instagram, Facebook, Globe, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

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
  const [expanded, setExpanded] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!user) {
        setCheckingVerification(false);
        return;
      }

      try {
        const { data: influencerData, error } = await supabase
          .from('influencers')
          .select('is_verified, verification_status')
          .eq('user_id', user.id)
          .single();

        if (!error && influencerData) {
          const verified = influencerData.is_verified || influencerData.verification_status === 'approved';
          setIsVerified(verified);
        }
      } catch (error) {
        console.log('Error checking verification:', error);
      } finally {
        setCheckingVerification(false);
      }
    };

    checkVerificationStatus();
  }, [user]);

  const handleTaskApply = (taskId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!isVerified) {
      navigate('/pending-verification');
      return;
    }

    navigate(`/tasks/${taskId}/submit`);
  };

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
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="w-full justify-between p-2"
            >
              <span className="text-sm font-medium">
                {tasks.length} Active Task{tasks.length !== 1 ? 's' : ''}
              </span>
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>

            {expanded && (
              <div className="space-y-2 pt-2 border-t">
                {tasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-sm">{task.title}</h4>
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        {task.reward_description}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                    {!user ? (
                      <Button
                        size="sm"
                        onClick={() => navigate('/auth')}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                      >
                        Sign In to Apply
                      </Button>
                    ) : !isVerified ? (
                      <div className="space-y-2">
                        <Button
                          size="sm"
                          disabled
                          className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                        >
                          <Shield className="w-4 h-4 mr-2" />
                          Verification Required
                        </Button>
                        <p className="text-xs text-orange-600 text-center">
                          You must be a verified influencer to apply
                        </p>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleTaskApply(task.id)}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                      >
                        Apply Now
                      </Button>
                    )}
                  </div>
                ))}
                {tasks.length > 3 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/business/${business.id}/tasks`)}
                    className="w-full"
                  >
                    View All {tasks.length} Tasks
                  </Button>
                )}
              </div>
            )}
          </div>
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
