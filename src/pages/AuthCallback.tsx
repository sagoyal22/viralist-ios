import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { track, trackOnce } from '@/lib/analytics';
import { discardOrphanSession } from '@/lib/authCleanup';
import { clearGoogleOAuthIntent, getGoogleOAuthAccountType, getGoogleOAuthIntent } from '@/lib/oauthIntent';


const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  // Guards against React StrictMode double-invoke and re-renders re-processing
  // the same OAuth return (which caused duplicate profile lookups).
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;
    // Route the user based on any existing profile so returning users (e.g. Google
    // sign-in) never restart onboarding. New users fall back to the signup flows.
    const routeAfterAuth = async (userId: string, userType: string, authUser?: any) => {
      // A Supabase session is NOT proof of a Viralist account: Google OAuth creates an
      // auth.users row for brand-new emails. Only an application profile counts.
      // URL params win over storage: they survive an origin switch, storage does not.
      const storedIntent =
        searchParams.get('mode') ||
        getGoogleOAuthIntent();
      // Only a real Google identity may be treated as a Google flow. Email confirmation
      // links (e.g. referral signups) must never hit the orphan-cleanup branch just
      // because a stale OAuth intent is still sitting in storage.
      const isGoogleFlow =
        authUser?.app_metadata?.provider === 'google' ||
        authUser?.identities?.some((i: any) => i.provider === 'google') === true;
      const intent = storedIntent || 'sign_up';

      console.log('[AuthCallback] resolving route', {
        userId,
        intentFromUrl: searchParams.get('mode'),
        intentFromStorage: getGoogleOAuthIntent(),
        typeFromUrl: searchParams.get('type'),
        typeFromStorage: getGoogleOAuthAccountType(),
      });

      const clearIntent = clearGoogleOAuthIntent;

      try {
        const { data: businessList } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', userId)
          .order('created_at', { ascending: true })
          .limit(1);
        if (businessList && businessList[0]) {
          clearIntent();
          navigate(`/business/${businessList[0].id}/dashboard`, { replace: true });
          return;
        }

        const { data: staffData } = await supabase
          .from('business_staff')
          .select('id, business_id')
          .eq('user_id', userId)
          .eq('status', 'active')
          .maybeSingle();
        if (staffData) {
          clearIntent();
          navigate(`/business/${staffData.business_id}/dashboard`, { replace: true });
          return;
        }

        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();
        if (influencerData) {
          clearIntent();
          navigate('/businesses', { replace: true });
          return;
        }
      } catch (e) {
        console.error('Error resolving profile after auth callback:', e);
      }

      // No Viralist profile exists for this authenticated user.
      // URL param first: it survives an origin switch, storage/cookies do not.
      const typeFromUrl = searchParams.get('type');
      const selectedType =
        (typeFromUrl === 'business' || typeFromUrl === 'influencer' ? typeFromUrl : null) ||
        getGoogleOAuthAccountType();

      const isExplicitSignUp = intent === 'sign_up' && (!isGoogleFlow || !!selectedType);


      if (isGoogleFlow && !isExplicitSignUp) {
        // Sign-in (or ambiguous) with no profile: never onboard, never default to
        // influencer. Delete the orphan auth user and bounce to Sign Up.
        await discardOrphanSession();
        navigate('/auth?tab=signup&reason=no_account', { replace: true });
        return;
      }


      // Explicit sign-up with a chosen role -> existing onboarding
      clearIntent();
      if (selectedType === 'business') navigate('/business-signup', { replace: true });
      else navigate('/influencer-signup', { replace: true });
    };



    const handleAuthCallback = async () => {
      try {
        // Get user type from URL parameter
        const userType = searchParams.get('type') || 'influencer';
        // Dedupe per verification token so reloads/race re-mounts don't inflate the count.
        const _hash = new URLSearchParams(window.location.hash.substring(1));
        const _tok = _hash.get('access_token') || searchParams.get('code') || 'unknown';
        trackOnce(
          `verification_email_clicked:token:${_tok.slice(0, 24)}`,
          'verification_email_clicked',
          { user_type: userType },
        );
        
        // First check if we already have a valid session (link already used)
        const { data: existingSession } = await supabase.auth.getSession();
        if (existingSession.session?.user) {
          console.log('Session already exists, redirecting...');
          setSuccess(true);
          setLoading(false);
          const sUser = existingSession.session.user;
          setTimeout(() => routeAfterAuth(sUser.id, userType, sUser), 400);
          return;
        }


        // Check for hash-based auth (Supabase sends tokens in hash for email confirmation)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        
        if (accessToken && refreshToken) {
          // Set the session from hash params
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          
          if (error) {
            console.error('Error setting session from hash:', error);
            setError('Authentication failed. The link may have expired. Please request a new verification email.');
            setLoading(false);
            return;
          }
          
          if (data.user) {
            console.log('Auth callback success (hash) for user:', data.user.id, 'type:', userType);
            setSuccess(true);
            setLoading(false);
            setTimeout(() => routeAfterAuth(data.user.id, userType, data.user), 400);

            return;
          }
        }

        // Try PKCE code exchange as fallback
        const code = searchParams.get('code');
        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          
          if (error) {
            console.error('Auth callback error:', error);
            // Check again for session in case of race condition
            const { data: sessionData } = await supabase.auth.getSession();
            if (sessionData.session?.user) {
              console.warn('Link invalid but session exists; continuing.');
              setSuccess(true);
              setLoading(false);
              const sUser2 = sessionData.session.user;
              setTimeout(() => routeAfterAuth(sUser2.id, userType, sUser2), 400);

              return;
            }
            setError('This verification link has expired or was already used. Please sign in or request a new verification email.');
            setLoading(false);
            return;
          }

          if (data.user) {
            console.log('Auth callback success (PKCE) for user:', data.user.id, 'type:', userType);
            setSuccess(true);
            setLoading(false);
            setTimeout(() => routeAfterAuth(data.user.id, userType, data.user), 400);

            return;
          }
        }

        // No valid auth method found
        setError('No authentication data found. Please try signing up again.');
        setLoading(false);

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