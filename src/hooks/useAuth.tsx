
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
          // Defer verification check to avoid blocking auth state
          setTimeout(async () => {
            if (!mounted) return;
            
            try {
              // Admin users bypass verification
              const isAdmin = session.user.email === 'viralist.llc@gmail.com';
              
              if (!isAdmin) {
                // Check if user is a business (businesses don't need verification)
                const { data: businessData } = await supabase
                  .from('businesses')
                  .select('id')
                  .eq('user_id', session.user.id)
                  .maybeSingle();

                if (!businessData) {
                  // Check influencer verification status - both conditions must be true
                  const { data: influencerData } = await supabase
                    .from('influencers')
                    .select('verification_status, is_verified')
                    .eq('user_id', session.user.id)
                    .maybeSingle();

                  console.log('Influencer verification data:', influencerData);

                  // User is not verified if BOTH conditions are not met
                  if (influencerData && 
                      (influencerData.verification_status !== 'approved' || !influencerData.is_verified)) {
                    console.log('User not fully verified, signing out. Status:', influencerData.verification_status, 'Is verified:', influencerData.is_verified);
                    await supabase.auth.signOut();
                    return;
                  }
                }
              }
            } catch (error) {
              console.error('Error checking verification status:', error);
              // Don't sign out on errors, just log them
            }
          }, 100);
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
          
          try {
            const isAdmin = session.user.email === 'viralist.llc@gmail.com';
            
            if (!isAdmin) {
              const { data: businessData } = await supabase
                .from('businesses')
                .select('id')
                .eq('user_id', session.user.id)
                .maybeSingle();

              if (!businessData) {
                const { data: influencerData } = await supabase
                  .from('influencers')
                  .select('verification_status, is_verified')
                  .eq('user_id', session.user.id)
                  .maybeSingle();

                console.log('Initial session - Influencer verification data:', influencerData);

                // User is not verified if BOTH conditions are not met
                if (influencerData && 
                    (influencerData.verification_status !== 'approved' || !influencerData.is_verified)) {
                  console.log('Initial session: User not fully verified, signing out. Status:', influencerData.verification_status, 'Is verified:', influencerData.is_verified);
                  await supabase.auth.signOut();
                  return;
                }
              }
            }
          } catch (error) {
            console.error('Error checking initial verification status:', error);
          }
        }, 100);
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
