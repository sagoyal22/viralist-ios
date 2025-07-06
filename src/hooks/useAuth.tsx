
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

  const checkVerificationStatus = async (userId: string): Promise<boolean> => {
    try {
      console.log('Checking verification status for user:', userId);
      
      // Check if user is admin first
      if (session?.user?.email === 'viralist.llc@gmail.com') {
        console.log('Admin user detected, bypassing verification');
        return true;
      }

      // Check if user is a business (businesses don't need verification)
      const { data: businessData } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (businessData) {
        console.log('User is a business, bypassing verification');
        return true;
      }

      // Force refresh the influencer data from database
      const { data: influencerData, error } = await supabase
        .from('influencers')
        .select('is_verified')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching influencer verification status:', error);
        return false;
      }

      console.log('Fresh influencer verification data:', influencerData);

      // Only check is_verified flag - simplified logic
      const isVerified = influencerData?.is_verified === true;
      console.log('User verification status:', isVerified);
      
      return isVerified;
    } catch (error) {
      console.error('Error in verification check:', error);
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
          // Force reload to clear any cached state
          window.location.href = '/';
          return;
        }
        
        // Only do verification checks for SIGNED_IN events
        if (event === 'SIGNED_IN' && session?.user) {
          // Defer verification check with longer delay to allow for database sync
          setTimeout(async () => {
            if (!mounted) return;
            
            const isVerified = await checkVerificationStatus(session.user.id);
            
            if (!isVerified) {
              console.log('User not verified, signing out');
              await supabase.auth.signOut();
              return;
            }
            
            console.log('User is verified, allowing login');
          }, 500); // Increased delay for better reliability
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
        setTimeout(async () => {
          if (!mounted) return;
          
          const isVerified = await checkVerificationStatus(session.user.id);
          
          if (!isVerified) {
            console.log('Initial session: User not verified, signing out');
            await supabase.auth.signOut();
            return;
          }
          
          console.log('Initial session: User is verified');
        }, 500); // Increased delay for better reliability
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
