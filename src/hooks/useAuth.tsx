import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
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

  const checkVerifiedWithRetry = async (userId: string, maxRetries = 3, delay = 500): Promise<boolean> => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        const { data, error } = await supabase
          .from('influencers')
          .select('is_verified')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.error(`Verification check attempt ${i + 1} failed:`, error);
          if (i === maxRetries - 1) {
            // On final attempt, return true to avoid signing out on database errors
            return true;
          }
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        if (data?.is_verified === true) {
          return true;
        }

        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      } catch (error) {
        console.error(`Verification check attempt ${i + 1} error:`, error);
        if (i === maxRetries - 1) {
          return true; // Don't sign out on errors
        }
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    return false;
  };

  const checkUserTypeAndVerification = async (userId: string, userEmail: string): Promise<boolean> => {
    console.log(`Checking user type and verification for user: ${userId}, email: ${userEmail}`);
    
    try {
      // Admin user bypass - check FIRST before any other checks using the passed email
      if (userEmail === 'viralist.llc@gmail.com') {
        console.log('Admin user detected, bypassing all verification checks');
        return true;
      }

      // Check if user is a business first
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (businessError) {
        console.error('Error checking business data:', businessError);
        // Don't sign out on database errors
        return true;
      }

      if (businessData) {
        console.log('User is a business, allowing access');
        return true;
      }

      // Check if user is an influencer
      const { data: influencerData, error: influencerError } = await supabase
        .from('influencers')
        .select('is_verified, verification_status, user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (influencerError) {
        console.error('Error checking influencer data:', influencerError);
        // Don't sign out on database errors - allow user to continue
        return true;
      }

      if (!influencerData) {
        console.log('User is not an influencer and not a business - likely a new user, allowing access');
        return true;
      }

      // Check if influencer was rejected - allow them to stay signed in but they'll see rejection page
      if (influencerData.verification_status === 'rejected') {
        console.log('Influencer was rejected, allowing them to stay signed in to see rejection status');
        return true; // Changed from false to true - let them stay signed in
      }

      // User is an influencer - check verification with retry logic
      console.log(`Influencer verification data:`, influencerData);
      
      // Use retry logic for verification check
      const isVerified = await checkVerifiedWithRetry(userId);
      
      if (isVerified) {
        console.log('Influencer is verified, allowing access');
        return true;
      }

      console.log('Influencer not verified after retry, requiring sign out');
      return false;
    } catch (error) {
      console.error('Error during user type and verification check:', error);
      // Don't sign out users if verification check fails due to errors
      return true;
    }
  };

  useEffect(() => {
    let mounted = true;

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        console.log('Auth state change:', event, session?.user?.email);
        
        // Always update session and user immediately
        setSession(session);
        setUser(session?.user ?? null);
        
        // Handle sign out event
        if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setLoading(false);
          return;
        }
        
        // Only do verification checks for SIGNED_IN events
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('User signed in, starting verification check...');
          
          // Use delay and retry mechanism for better reliability
          setTimeout(async () => {
            if (!mounted) return;
            
            try {
              const shouldAllowAccess = await checkUserTypeAndVerification(session.user.id, session.user.email || '');
              
              if (!shouldAllowAccess) {
                console.log('User verification failed, signing out');
                await supabase.auth.signOut();
                return;
              }
              
              console.log('User verification passed, allowing access');
            } catch (error) {
              console.error('Error during verification check, allowing user to continue:', error);
              // Don't sign out on verification errors
            }
            
            setLoading(false);
          }, 1000);
        } else {
          setLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      
      console.log('Initial session check:', session?.user?.email);
      
      setSession(session);
      setUser(session?.user ?? null);
      
      // Do verification check for existing sessions
      if (session?.user) {
        console.log('Existing session found, starting verification check...');
        
        setTimeout(async () => {
          if (!mounted) return;
          
          try {
            const shouldAllowAccess = await checkUserTypeAndVerification(session.user.id, session.user.email || '');
            
            if (!shouldAllowAccess) {
              console.log('Initial session: User verification failed, signing out');
              await supabase.auth.signOut();
              return;
            }
            
            console.log('Initial session: User verification passed');
          } catch (error) {
            console.error('Error during initial verification check, allowing user to continue:', error);
            // Don't sign out on verification errors
          }
          
          setLoading(false);
        }, 1000);
      } else {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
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
    console.log('Signing out user');
    setLoading(true);
    
    try {
      await supabase.auth.signOut();
      // Clear local state immediately
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error during sign out:', error);
    } finally {
      setLoading(false);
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
