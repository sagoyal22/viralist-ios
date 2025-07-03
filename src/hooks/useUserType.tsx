
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export interface UserTypeData {
  userType: 'influencer' | 'business' | null;
  influencerData?: any;
  businessData?: any;
  loading: boolean;
}

export const useUserType = (): UserTypeData => {
  const { user } = useAuth();
  const [userType, setUserType] = useState<'influencer' | 'business' | null>(null);
  const [influencerData, setInfluencerData] = useState<any>(null);
  const [businessData, setBusinessData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserType = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Check if user is an influencer
        const { data: influencer } = await supabase
          .from('influencers')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (influencer) {
          setUserType('influencer');
          setInfluencerData(influencer);
          setLoading(false);
          return;
        }

        // Check if user is a business
        const { data: business } = await supabase
          .from('businesses')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (business) {
          setUserType('business');
          setBusinessData(business);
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
  }, [user]);

  return { userType, influencerData, businessData, loading };
};
