
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OnboardingHeader } from '@/components/onboarding/OnboardingHeader';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserAccess = async () => {
      if (!user) {
        navigate('/auth');
        return;
      }

      try {
        // Check if user is an admin
        const { data: adminData } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'developer')
          .single();

        if (adminData) {
          // Admin users should not access onboarding
          navigate('/admin/dashboard');
          return;
        }

        // Check if user already has an influencer profile
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (influencerData) {
          // User already has a profile, redirect to businesses
          navigate('/businesses');
          return;
        }

        setLoading(false);
      } catch (error) {
        console.error('Error checking user access:', error);
        setLoading(false);
      }
    };

    checkUserAccess();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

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
