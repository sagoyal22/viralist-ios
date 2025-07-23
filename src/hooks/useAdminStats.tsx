import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminStats {
  totalUsers: number;
  totalBusinesses: number;
  totalInfluencers: number;
  pendingSubmissions: number;
  loading: boolean;
}

export const useAdminStats = (): AdminStats => {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalBusinesses: 0,
    totalInfluencers: 0,
    pendingSubmissions: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get total businesses
        const { count: businessCount } = await supabase
          .from('businesses')
          .select('*', { count: 'exact', head: true });

        // Get total influencers (all influencers, not just verified)
        const { count: totalInfluencerCount } = await supabase
          .from('admin_verification_queue')
          .select('*', { count: 'exact', head: true });

        // Get verified influencers from verification queue
        const { count: verifiedInfluencerCount } = await supabase
          .from('admin_verification_queue')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'approved');

        // Get pending submissions
        const { count: pendingCount } = await supabase
          .from('task_submissions')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');

        // Calculate total users (businesses + all influencers)
        const totalUsers = (businessCount || 0) + (totalInfluencerCount || 0);

        setStats({
          totalUsers,
          totalBusinesses: businessCount || 0,
          totalInfluencers: verifiedInfluencerCount || 0,
          pendingSubmissions: pendingCount || 0,
          loading: false,
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
        setStats(prev => ({ ...prev, loading: false }));
      }
    };

    fetchStats();
  }, []);

  return stats;
};