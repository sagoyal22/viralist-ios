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

  const checkVerificationStatusWithRetry = async (userId: string, retries = 3): Promise<boolean> => {
    console.log(`Checking verification status for user: ${userId} (attempt ${4 - retries})`);
    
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

      // Refresh session to ensure we have the latest data
      await supabase.auth.refreshSession();

      // Force fresh fetch from database
      const { data: influencerData, error } = await supabase
        .from('influencers')
        .select('is_verified, verification_status, user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching influencer verification status:', error);
        
        // If we have retries left and it's a network/temporary error, try again
        if (retries > 1) {
          console.log(`Retrying verification check in 500ms... (${retries - 1} retries left)`);
          await new Promise(resolve => setTimeout(resolve, 500));
          return checkVerificationStatusWithRetry(userId, retries - 1);
        }
        
        return false;
      }

      console.log('Fresh influencer verification data:', influencerData);

      if (!influencerData) {
        console.log('No influencer record found');
        return false;
      }

      // Use only is_verified field for simpler logic
      const isVerified = influencerData.is_verified === true;
      console.log(`User verification status: is_verified=${isVerified}`);
      
      // If not verified and we have retries left, wait and try again (handles sync delays)
      if (!isVerified && retries > 1) {
        console.log(`User not verified, retrying in 500ms... (${retries - 1} retries left)`);
        await new Promise(resolve => setTimeout(resolve, 500));
        return checkVerificationStatusWithRetry(userId, retries - 1);
      }
      
      return isVerified;
    } catch (error) {
      console.error('Error in verification check:', error);
      
      // If we have retries left, try again
      if (retries > 1) {
        console.log(`Retrying verification check due to error... (${retries - 1} retries left)`);
        await new Promise(resolve => setTimeout(resolve, 500));
        return checkVerificationStatusWithRetry(userId, retries - 1);
      }
      
      return false;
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
          console.log('User signed out, redirecting to home');
          window.location.href = '/';
          return;
        }
        
        // Only do verification checks for SIGNED_IN events
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('User signed in, starting verification check...');
          
          // Use longer delay and retry mechanism for better reliability
          setTimeout(async () => {
            if (!mounted) return;
            
            try {
              const isVerified = await checkVerificationStatusWithRetry(session.user.id);
              
              if (!isVerified) {
                console.log('User not verified after all retries, signing out');
                await supabase.auth.signOut();
                return;
              }
              
              console.log('User is verified, allowing login');
            } catch (error) {
              console.error('Error during verification check, signing out for safety:', error);
              await supabase.auth.signOut();
            }
          }, 1000); // Increased initial delay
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
            const isVerified = await checkVerificationStatusWithRetry(session.user.id);
            
            if (!isVerified) {
              console.log('Initial session: User not verified after all retries, signing out');
              await supabase.auth.signOut();
              return;
            }
            
            console.log('Initial session: User is verified');
          } catch (error) {
            console.error('Error during initial verification check, signing out for safety:', error);
            await supabase.auth.signOut();
          }
        }, 1000); // Increased initial delay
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
      
      // Force redirect to home page
      window.location.href = '/';
    } catch (error) {
      console.error('Error during sign out:', error);
      // Force redirect even on error
      window.location.href = '/';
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
