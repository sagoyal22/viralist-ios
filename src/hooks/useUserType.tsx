
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export interface UserTypeData {
  userType: 'influencer' | 'business' | 'staff' | null;
  influencerData?: any;
  businessData?: any;
  staffData?: any;
  loading: boolean;
}

export const useUserType = (): UserTypeData => {
  const { user } = useAuth();
  const [userType, setUserType] = useState<'influencer' | 'business' | 'staff' | null>(null);
  const [influencerData, setInfluencerData] = useState<any>(null);
  const [businessData, setBusinessData] = useState<any>(null);
  const [staffData, setStaffData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserType = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Check if user is an influencer (zero rows is a valid result)
        const { data: influencer } = await supabase
          .from('influencers')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (influencer) {
          setUserType('influencer');
          setInfluencerData(influencer);
          setLoading(false);
          return;
        }

        // Check if user is a business (may own up to 3 stores — use the oldest)
        const { data: businessRows } = await supabase
          .from('businesses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(1);
        const business = businessRows && businessRows[0];

        if (business) {
          setUserType('business');
          setBusinessData(business);
          setLoading(false);
          return;
        }

        // Check if user is staff (zero rows is a valid result)
        const { data: staff } = await supabase
          .from('business_staff')
          .select('*, businesses(id, business_name)')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();

        if (staff) {
          setUserType('staff');
          setStaffData(staff);
          setLoading(false);
          return;
        }

        setUserType(null);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching user type:', error);
        setLoading(false);
      }
    };

    fetchUserType();
  }, [user?.id]);

  return { userType, influencerData, businessData, staffData, loading };
};
