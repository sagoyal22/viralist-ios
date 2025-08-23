
import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

        // Handle email verification completion
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('SIGNED_IN event detected, checking URL for verification...');
          console.log('Current URL:', window.location.href);
          console.log('Hash:', window.location.hash);
          
          const urlParams = new URLSearchParams(window.location.hash.substring(1));
          const type = urlParams.get('type');
          console.log('URL type parameter:', type);
          
          // If this is from email verification (signup type in URL)
          if (type === 'signup') {
            console.log('Email verification detected!');
            // Get the saved user type and onboarding step from localStorage
            const savedUserType = localStorage.getItem('signupUserType');
            const savedStep = localStorage.getItem('signupStep');
            console.log('Saved user type:', savedUserType);
            console.log('Saved step:', savedStep);
            
            // Clear the URL hash to clean up the tokens from the URL
            window.history.replaceState({}, document.title, window.location.pathname);
            
            // Small delay to ensure state is properly set before redirect
            setTimeout(() => {
              // Construct redirect URL based on saved step
              let redirectUrl;
              if (savedUserType === 'business') {
                console.log('Redirecting to business signup...');
                redirectUrl = savedStep ? `/business-signup/${savedStep}` : '/business-signup';
              } else {
                console.log('Redirecting to influencer signup...');
                redirectUrl = savedStep ? `/influencer-signup/${savedStep}` : '/influencer-signup';
              }
              
              console.log('Redirecting to:', redirectUrl);
              localStorage.removeItem('signupUserType');
              localStorage.removeItem('signupStep');
              window.location.href = redirectUrl;
            }, 100);
          } else {
            console.log('No signup type in URL, checking for existing user profile...');
          }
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

  const signUp = async (email: string, password: string) => {
    // Get signup intent from localStorage to include in redirect
    const signupIntent = localStorage.getItem('signupUserType') || 'influencer';
    const origin = window.location.origin;
    const redirectUrl = `${origin}/auth/confirm?role=${signupIntent}`;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl
      }
    });
    return { data, error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { error };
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
