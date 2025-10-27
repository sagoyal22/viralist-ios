import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';

const AuthConfirm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleAuthConfirmation = async () => {
      try {
        // Wait for auth state to settle
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (!user) {
          setError('Authentication failed. Please try signing up again.');
          setLoading(false);
          return;
        }

        // Get role from URL params or fallback to localStorage
        const roleFromUrl = searchParams.get('role');
        const roleFromStorage = localStorage.getItem('signupUserType');
        const userRole = roleFromUrl || roleFromStorage || 'influencer';

        console.log('Auth confirmation - Role:', userRole, 'User ID:', user.id);

        if (userRole === 'business') {
          // Check if business profile exists
          const { data: businessData } = await supabase
            .from('businesses')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();

          if (businessData) {
            // Business profile exists, redirect to success page
            console.log('Business profile exists, redirecting to success page');
            navigate(`/business/${businessData.id}/success`);
          } else {
            // No business profile, redirect to business signup
            console.log('No business profile, redirecting to business signup');
            navigate('/business-signup');
          }
        } else {
          // Influencer flow
          const { data: influencerData } = await supabase
            .from('influencers')
            .select('id, verification_status')
            .eq('user_id', user.id)
            .maybeSingle();

          if (influencerData) {
            // Influencer profile exists - check verification status
            if (influencerData.verification_status === 'approved') {
              console.log('Influencer is approved, redirecting to businesses');
              navigate('/businesses');
            } else {
              console.log('Influencer pending verification, redirecting to verification page');
              navigate('/verification');
            }
          } else {
            // No influencer profile, redirect to onboarding to create it
            console.log('No influencer profile, redirecting to onboarding');
            navigate('/onboarding');
          }
        }

        // Clean up localStorage
        localStorage.removeItem('signupUserType');
        localStorage.removeItem('signupStep');

      } catch (error) {
        console.error('Auth confirmation error:', error);
        setError('Something went wrong. Please try again.');
        setLoading(false);
      }
    };

    if (user !== null) {
      handleAuthConfirmation();
    }
  }, [user, navigate, searchParams]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-red-600">Authentication Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <button
              onClick={() => navigate('/auth')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg px-4 py-2 hover:opacity-90 transition-opacity"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2">
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-600" />
            )}
            {loading ? 'Confirming Account...' : 'Account Confirmed!'}
          </CardTitle>
          <CardDescription>
            {loading 
              ? 'Please wait while we set up your account...'
              : 'Redirecting you to the appropriate dashboard...'
            }
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
};

export default AuthConfirm;