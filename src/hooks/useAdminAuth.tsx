import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface AdminAuthData {
  isAdmin: boolean;
  adminRole: 'developer' | 'moderator' | 'viewer' | null;
  loading: boolean;
}

export const useAdminAuth = (): AdminAuthData => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'developer' | 'moderator' | 'viewer' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false);
        setAdminRole(null);
        setLoading(false);
        return;
      }

      try {
        // Use the secure database function to check admin status
        const { data, error } = await supabase.rpc('is_user_admin', {
          user_id: user.id
        });

        if (error) {
          console.error('Error checking admin status:', error);
          setIsAdmin(false);
          setAdminRole(null);
        } else {
          setIsAdmin(data || false);
          
          // If user is admin, get their role
          if (data) {
            const { data: adminData } = await supabase
              .from('admin_users')
              .select('role')
              .eq('user_id', user.id)
              .single();
            
            setAdminRole(adminData?.role || null);
          } else {
            setAdminRole(null);
          }
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        setIsAdmin(false);
        setAdminRole(null);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, [user]);

  return { isAdmin, adminRole, loading };
};