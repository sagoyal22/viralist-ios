
import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AdminAuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signInAdmin: (email: string, password: string) => Promise<{ error: any }>;
  signOutAdmin: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAdminStatus = async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    // Hardcoded check for the specific admin email
    if (currentUser.email === 'viralist.llc@gmail.com') {
      console.log('Checking admin status for:', currentUser.email);
      try {
        // Verify the admin exists in the admin_users table
        const { data: adminData, error } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', currentUser.id)
          .eq('role', 'developer')
          .maybeSingle();

        if (adminData && !error) {
          console.log('Admin verified in database');
          setIsAdmin(true);
        } else {
          console.log('Admin not found in database or error:', error);
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        setIsAdmin(false);
      }
    } else {
      setIsAdmin(false);
    }
    setLoading(false);
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Admin auth state change:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        
        // Use setTimeout to prevent blocking the auth state change
        setTimeout(() => {
          checkAdminStatus(session?.user ?? null);
        }, 0);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Admin initial session check:', session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      
      // Use setTimeout to prevent blocking
      setTimeout(() => {
        checkAdminStatus(session?.user ?? null);
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInAdmin = async (email: string, password: string) => {
    // Only allow the specific admin email
    if (email !== 'viralist.llc@gmail.com') {
      return { error: { message: 'Access denied' } };
    }

    console.log('Attempting admin sign in for:', email);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('Admin sign in error:', error);
    } else {
      console.log('Admin sign in successful');
    }

    return { error };
  };

  const signOutAdmin = async () => {
    console.log('Admin signing out');
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setIsAdmin(false);
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error signing out admin:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthContext.Provider value={{
      user,
      session,
      isAdmin,
      loading,
      signInAdmin,
      signOutAdmin
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
