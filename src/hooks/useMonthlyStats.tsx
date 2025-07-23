import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface MonthlyData {
  month: string;
  verifiedInfluencers: number;
  businesses: number;
}

export const useMonthlyStats = () => {
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthlyStats = async () => {
      try {
        // Get monthly verified influencer counts from admin_verification_queue
        const { data: influencerData } = await supabase
          .from('admin_verification_queue')
          .select('created_at')
          .eq('status', 'approved');

        // Get monthly business counts
        const { data: businessData } = await supabase
          .from('businesses')
          .select('created_at');

        // Process data to get monthly counts
        const monthlyMap = new Map<string, { verifiedInfluencers: number; businesses: number }>();

        // Get last 12 months
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthKey = date.toISOString().substring(0, 7); // YYYY-MM
          const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          monthlyMap.set(monthKey, { verifiedInfluencers: 0, businesses: 0 });
        }

        // Count verified influencers by month
        influencerData?.forEach(influencer => {
          const monthKey = influencer.created_at.substring(0, 7);
          const existing = monthlyMap.get(monthKey);
          if (existing) {
            existing.verifiedInfluencers++;
          }
        });

        // Count businesses by month
        businessData?.forEach(business => {
          const monthKey = business.created_at.substring(0, 7);
          const existing = monthlyMap.get(monthKey);
          if (existing) {
            existing.businesses++;
          }
        });

        // Convert to array format for chart
        const chartData: MonthlyData[] = Array.from(monthlyMap.entries()).map(([monthKey, counts]) => {
          const date = new Date(monthKey + '-01');
          const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          return {
            month: monthName,
            verifiedInfluencers: counts.verifiedInfluencers,
            businesses: counts.businesses
          };
        });

        setMonthlyData(chartData);
      } catch (error) {
        console.error('Error fetching monthly stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyStats();
  }, []);

  return { monthlyData, loading };
};