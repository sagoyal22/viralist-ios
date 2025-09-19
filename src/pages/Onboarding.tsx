
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OnboardingHeader } from '@/components/onboarding/OnboardingHeader';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!user) {
        navigate('/auth');
        return;
      }

      // Check if user already has completed onboarding
      try {
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id, verification_status')
          .eq('user_id', user.id)
          .maybeSingle();

        // If influencer profile exists with data, redirect to appropriate page
        if (influencerData) {
          if (influencerData.verification_status === 'approved') {
            navigate('/businesses', { replace: true });
          } else {
            navigate('/verification', { replace: true });
          }
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      }
    };

    checkOnboardingStatus();
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <OnboardingHeader />
        <Card>
          <CardHeader>
            <CardTitle>Influencer Onboarding</CardTitle>
            <CardDescription>
              Tell us about yourself and your social media presence
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OnboardingForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
