import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Get user type from URL parameter
        const userType = searchParams.get('type') || 'influencer';
        
        // Exchange the auth code for a session
        const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
        
        // If Supabase says the link is invalid/expired, it's often because it was already used.
        // In that case, if we already have a valid session, continue as success.
        if (error) {
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session?.user) {
            console.warn('Link invalid but session exists; continuing.');
            setSuccess(true);
            setLoading(false);
            setTimeout(() => {
              if (userType === 'business') navigate('/business-signup', { replace: true });
              else navigate('/influencer-signup', { replace: true });
            }, 400);
            return;
          }

          console.error('Auth callback error:', error);
          setError('This verification link has expired or was already used. If you already have an account, please sign in instead. Otherwise, request a new verification email.');
          setLoading(false);
          return;
        }

        if (!data.user) {
          // Same recovery: if user already has a session, continue
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session?.user) {
            setSuccess(true);
            setLoading(false);
            setTimeout(() => {
              if (userType === 'business') navigate('/business-signup', { replace: true });
              else navigate('/influencer-signup', { replace: true });
            }, 400);
            return;
          }

          setError('Authentication failed. Please try again.');
          setLoading(false);
          return;
        }

        console.log('Auth callback success for user:', data.user.id, 'type:', userType);
        
        // Set success state briefly before redirect
        setSuccess(true);
        setLoading(false);
        
        // Redirect directly to the appropriate signup page based on user type
        setTimeout(() => {
          if (userType === 'business') {
            navigate('/business-signup', { replace: true });
          } else {
            navigate('/influencer-signup', { replace: true });
          }
        }, 400);

      } catch (err) {
        console.error('Unexpected error in auth callback:', err);
        setError('Something went wrong during authentication. Please try again.');
        setLoading(false);
      }
    };

    handleAuthCallback();
  }, [navigate, searchParams]);

  // Validate and sanitize the next parameter to prevent open redirects
  const validateNextParam = (next: string | null): string | null => {
    if (!next) return null;
    
    // Only allow internal paths starting with /
    if (!next.startsWith('/')) return null;
    
    // Blocklist of disallowed paths
    const disallowed = ['/auth/callback', '/auth/confirm'];
    if (disallowed.some(path => next.startsWith(path))) return null;
    
    return next;
  };

  const handleResendVerification = () => {
    const userType = searchParams.get('type') || 'influencer';
    navigate('/auth', { replace: true });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2 text-red-600">
              <XCircle className="w-6 h-6" />
              Authentication Error
            </CardTitle>
            <CardDescription className="text-sm">{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleResendVerification} className="w-full">
              Go to Sign Up
            </Button>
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
            ) : success ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : null}
            {loading ? 'Verifying Account...' : 'Account Verified!'}
          </CardTitle>
          <CardDescription>
            {loading 
              ? 'Please wait while we verify your account...'
              : 'Redirecting you to complete your profile...'
            }
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
};

export default AuthCallback;