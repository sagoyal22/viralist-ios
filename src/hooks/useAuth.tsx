
import { useState, useEffect, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { identify, resetAnalytics, track, startTiming, trackLandingToSignupIntent } from '@/lib/analytics';
import { AuthContext } from './auth-context';
import { clearGoogleOAuthIntent, persistGoogleOAuthIntent } from '@/lib/oauthIntent';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.id);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        try {
          if (session?.user) {
            identify(session.user.id, {
              email: session.user.email,
              provider: session.user.app_metadata?.provider,
            });
          } else if (event === 'SIGNED_OUT') {
            resetAnalytics();
          }
        } catch (e) {
          console.warn('analytics auth hook failed', e);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle OAuth return from Google inside the native iOS app
useEffect(() => {
  if (!Capacitor.isNativePlatform()) return;

  let listenerHandle: { remove: () => Promise<void> } | undefined;

  CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
    if (!url.startsWith('viralist://auth/callback')) return;

    console.log('[DeepLink] OAuth callback:', url);
    console.log('[DeepLink] HANDLER VERSION 2');

    try {
      const callbackUrl = new URL(url);

      console.log('[DeepLink] HANDLER VERSION 2');

      const code = callbackUrl.searchParams.get('code');
      const type = callbackUrl.searchParams.get('type');
      const mode = callbackUrl.searchParams.get('mode');
      
      // Supabase implicit OAuth returns tokens in the # fragment
      const hashParams = new URLSearchParams(
        callbackUrl.hash.replace(/^#/, '')
      );
      
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      
      console.log('[DeepLink] OAuth data:', {
        hasCode: !!code,
        hasAccessToken: !!accessToken,
        hasRefreshToken: !!refreshToken,
        type,
        mode,
      });
      
      if (accessToken && refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      
        if (error) {
          console.error('[DeepLink] setSession failed:', error);
          return;
        }
      
        console.log(
          '[DeepLink] Session established:',
          data.session?.user?.id
        );
      } else if (code) {
        const { error } =
          await supabase.auth.exchangeCodeForSession(code);
      
        if (error) {
          console.error('[DeepLink] Code exchange failed:', error);
          return;
        }
      } else {
        console.error('[DeepLink] No OAuth credentials found');
        return;
      }
      
      await Browser.close();
      
      // Now the Supabase session already exists.
      // Send AuthCallback only the routing information.
      const params = new URLSearchParams();
      
      if (type) params.set('type', type);
      if (mode) params.set('mode', mode);
      
      window.location.href =
        `/auth/callback?${params.toString()}`;
      
    } catch (error) {
      console.error('[DeepLink] OAuth callback failed:', error);
    }
  }).then((listener) => {
    listenerHandle = listener;
  });

  return () => {
    listenerHandle?.remove();
  };
}, []);

  const signUp = async (email: string, password: string) => {
    // Store user type for routing after callback
    const signupIntent = localStorage.getItem('signupUserType') || 'influencer';
    
    // Use the published domain for production, otherwise current origin for preview
    const isNativeApp = Capacitor.isNativePlatform();

    const isProductionWebsite =
      window.location.hostname === 'viralist.live' ||
      window.location.hostname === 'www.viralist.live' ||
      window.location.hostname === 'viralist.lovable.app';

    const baseUrl = isNativeApp
      ? 'https://viralist.live'
      : isProductionWebsite
        ? 'https://viralist.live'
        : window.location.origin;
    
    const redirectUrl =
      `${baseUrl}/auth/callback?type=${encodeURIComponent(signupIntent)}&mode=sign_up`;

  

    
    console.log('Signup redirect URL:', redirectUrl);
    
    track('signup_started', { email, intent: signupIntent });

    // Time from first landing → signup_started (fires once per landing session)
    trackLandingToSignupIntent({ intent: signupIntent, source: 'signup_submit' });

    // Start funnel timer: signup → profile completed
    startTiming('signup_funnel', true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          account_type: signupIntent,
        },
        emailRedirectTo: redirectUrl,
      },
    });
    
    // Supabase quirk: existing-email signup returns no error but an empty `identities` array.
    // Real new signup with verification email dispatched ⇒ identities has >=1 entry.
    const isNewSignup =
      !error &&
      !!data?.user &&
      Array.isArray((data.user as any).identities) &&
      (data.user as any).identities.length > 0;

    if (isNewSignup) {
      track('signup_completed', { email, intent: signupIntent });
    } else if (!error && data?.user) {
      // Surfaces inflation source without polluting signup_completed
      track('signup_started', {
        email,
        intent: signupIntent,
        outcome: 'duplicate_email_or_smtp_silent_fail',
      });
    }
    return { data, error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { error };
  };

  const signInWithGoogle = async (
    accountType?: 'influencer' | 'business',
    mode: 'sign_in' | 'sign_up' = 'sign_up'
  ) => {
    // Only a Google *sign up* carries an account-type intent. A Google *sign in*
    // must resolve the account type from the user's existing profile.
    let intent: string | null = null;
    if (mode === 'sign_up') {
      intent = accountType || localStorage.getItem('signupUserType') || 'influencer';
      localStorage.setItem('signupUserType', intent);
    } else {
      localStorage.removeItem('signupUserType');
    }

    // Persist the intent across the OAuth round-trip using storage plus a short-lived
    // cookie, so the fallback still works if Supabase returns to `/` or `/#`.
    persistGoogleOAuthIntent(mode, intent as 'influencer' | 'business' | null);

    // Carry the intent in the URL itself. localStorage/cookies are ORIGIN-scoped, so if
    // Supabase bounces the user to the Site URL (a different origin than where they
    // clicked), the stored intent is invisible and routing silently dies. Query params
    // on redirectTo survive that because Supabase preserves them (allow-list entries
    // match on prefix / wildcard).
    const callbackParams = new URLSearchParams({ mode });
    if (mode === 'sign_up' && intent) callbackParams.set('type', intent);

    const isNativeApp = Capacitor.isNativePlatform();

   const redirectUrl = isNativeApp
  ? `viralist://auth/callback?${callbackParams.toString()}`
  : `${window.location.origin}/auth/callback?${callbackParams.toString()}`;

    // Diagnostic: this exact string must be whitelisted in Supabase → Auth → URL Configuration → Redirect URLs
    console.log('[GoogleOAuth] redirectTo:', redirectUrl);
    console.log('[GoogleOAuth] window.location.origin:', window.location.origin, '| mode:', mode, '| accountType:', intent);

    try {
      if (mode === 'sign_up') {
        track('signup_started', { intent: intent || 'unknown', provider: 'google' });
      }
    } catch (e) {
      console.warn('analytics google signin failed', e);
    }

    console.log("IS NATIVE:", isNativeApp);
    console.log("Redirect URL:", redirectUrl);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: isNativeApp,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    
    if (error) {
      return { error };
    }
    
    if (isNativeApp && data?.url) {
      await Browser.open({
        url: data.url,
      });
    }
    
    return { error: null };
  };


  const signOut = async () => {
    try {
      console.log('Starting sign out process...');
      
      // Clear local state first
      setUser(null);
      setSession(null);
      setLoading(false);
      
      // Clear localStorage manually as a backup
      localStorage.removeItem('sb-uugudxpmmyqjyarxhtds-auth-token');
      
      // Clear signup intent and other temporary data
      localStorage.removeItem('signupUserType');
      localStorage.removeItem('signupStep');
      clearGoogleOAuthIntent();
      localStorage.removeItem('admin_otp_verified');
      localStorage.removeItem('admin_verification_in_progress');
      
      // Attempt to sign out from Supabase, but don't fail if session is missing
      try {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error && error.message !== 'Auth session missing!') {
          console.warn('Supabase sign out warning:', error);
        }
      } catch (supabaseError) {
        console.warn('Supabase sign out failed (expected if session expired):', supabaseError);
      }
      
      console.log('Sign out completed successfully');
      
      // Redirect to home page
      window.location.href = '/';
      
    } catch (error) {
      console.error('Unexpected error during sign out:', error);
      // Still redirect even if there was an error
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
