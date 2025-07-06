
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
    console.log(`Checking verification status for user: ${userId}`);
    
    try {
      // Admin user bypass
      if (session?.user?.email === 'viralist.llc@gmail.com') {
        console.log('Admin user detected, bypassing verification');
        return true;
      }

      // Business user bypass
      const { data: businessData } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (businessData) {
        console.log('User is a business, bypassing verification');
        return true;
      }

      // Retry logic for influencer verification check
      for (let i = 0; i < maxRetries; i++) {
        console.log(`Verification check attempt ${i + 1}/${maxRetries}`);
        
        // Refresh session to ensure we have the latest data
        if (i > 0) {
          await supabase.auth.refreshSession();
        }

        const { data: influencerData, error } = await supabase
          .from('influencers')
          .select('is_verified, verification_status, user_id')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.error(`Verification check failed on attempt ${i + 1}:`, error);
          // If this is the last attempt and we have an error, don't sign out - just allow continuation
          if (i === maxRetries - 1) {
            console.error("All verification checks failed due to errors, allowing user to continue");
            return true; // Allow user to stay logged in if verification check fails due to errors
          }
          continue;
        }

        console.log(`Attempt ${i + 1} - Influencer verification data:`, influencerData);

        if (!influencerData) {
          console.log('No influencer record found');
          return false;
        }

        // Check if user is verified - use only is_verified for simpler logic
        if (influencerData.is_verified === true) {
          console.log(`User verification confirmed: is_verified=${influencerData.is_verified}`);
          return true;
        }

        // If not verified and we have retries left, wait and try again
        if (i < maxRetries - 1) {
          console.log(`User not verified, waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      
      console.log('User not verified after all retries');
      return false;
    } catch (error) {
      console.error('Error during verification check:', error);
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
          return;
        }
        
        // Only do verification checks for SIGNED_IN events
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('User signed in, starting verification check...');
          
          // Use delay and retry mechanism for better reliability
          setTimeout(async () => {
            if (!mounted) return;
            
            try {
              const isVerified = await checkVerifiedWithRetry(session.user.id);
              
              if (!isVerified) {
                console.log('User not verified after all retries, signing out');
                await supabase.auth.signOut();
                return;
              }
              
              console.log('User is verified, allowing login');
            } catch (error) {
              console.error('Error during verification check, allowing user to continue:', error);
              // Don't sign out on verification errors
            }
          }, 1000);
        }
        
        setLoading(false);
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
            const isVerified = await checkVerifiedWithRetry(session.user.id);
            
            if (!isVerified) {
              console.log('Initial session: User not verified after all retries, signing out');
              await supabase.auth.signOut();
              return;
            }
            
            console.log('Initial session: User is verified');
          } catch (error) {
            console.error('Error during initial verification check, allowing user to continue:', error);
            // Don't sign out on verification errors
          }
        }, 1000);
      }
      
      setLoading(false);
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
