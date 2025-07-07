
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Building2 } from 'lucide-react';

interface BusinessSignupData {
  businessName: string;
  industry: string;
  location: string;
  description: string;
  userEmail: string;
}

interface BusinessProfileCompletionProps {
  onComplete?: () => void;
}

const BusinessProfileCompletion = ({ onComplete }: BusinessProfileCompletionProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessSignupData | null>(null);

  useEffect(() => {
    // Check if there's pending business signup data
    const pendingData = localStorage.getItem('pendingBusinessSignup');
    if (pendingData) {
      try {
        const data = JSON.parse(pendingData);
        // Verify this data belongs to the current user
        if (user?.email === data.userEmail) {
          setBusinessData(data);
        } else {
          // Clean up if email doesn't match
          localStorage.removeItem('pendingBusinessSignup');
        }
      } catch (error) {
        console.error('Error parsing pending business data:', error);
        localStorage.removeItem('pendingBusinessSignup');
      }
    }
  }, [user]);

  const completeBusinessProfile = async () => {
    if (!user || !businessData) {
      console.log('Missing user or business data');
      return;
    }

    setLoading(true);

    try {
      console.log('Creating business profile with authenticated user_id:', user.id);

      const { error: businessError } = await supabase
        .from('businesses')
        .insert({
          user_id: user.id,
          business_name: businessData.businessName,
          industry: businessData.industry as any,
          location: businessData.location,
          description: businessData.description
        });

      if (businessError) {
        console.error('Business creation error:', businessError);
        throw businessError;
      }

      console.log('Business profile created successfully');

      // Clean up the pending data
      localStorage.removeItem('pendingBusinessSignup');

      toast({
        title: "Business Profile Created",
        description: "Your business profile has been created successfully!",
      });

      // Call the completion callback
      if (onComplete) {
        onComplete();
      }

    } catch (error: any) {
      console.error('Error completing business profile:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to create business profile',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Don't render if no pending business data
  if (!businessData) {
    return null;
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-white" />
        </div>
        <CardTitle>Complete Your Business Profile</CardTitle>
        <CardDescription>
          Your email has been confirmed! Now let's finish setting up your business profile.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p><strong>Business Name:</strong> {businessData.businessName}</p>
          <p><strong>Industry:</strong> {businessData.industry}</p>
          <p><strong>Location:</strong> {businessData.location}</p>
          {businessData.description && (
            <p><strong>Description:</strong> {businessData.description}</p>
          )}
        </div>
        
        <Button 
          onClick={completeBusinessProfile} 
          className="w-full bg-gradient-primary hover:opacity-90"
          disabled={loading}
        >
          {loading ? 'Creating Profile...' : 'Complete Business Profile'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default BusinessProfileCompletion;
