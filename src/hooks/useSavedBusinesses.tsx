import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useSavedBusinesses = () => {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      const { data } = await supabase
        .from('saved_businesses')
        .select('business_id')
        .eq('user_id', user.id);

      if (active) {
        setSavedIds(new Set((data || []).map((r: any) => r.business_id)));
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const toggleSaved = useCallback(
    async (businessId: string) => {
      if (!user) return;
      const isSaved = savedIds.has(businessId);

      // Optimistic update
      setSavedIds((prev) => {
        const next = new Set(prev);
        isSaved ? next.delete(businessId) : next.add(businessId);
        return next;
      });

      const { error } = isSaved
        ? await supabase
            .from('saved_businesses')
            .delete()
            .eq('user_id', user.id)
            .eq('business_id', businessId)
        : await supabase
            .from('saved_businesses')
            .insert({ user_id: user.id, business_id: businessId });

      if (error) {
        // Revert
        setSavedIds((prev) => {
          const next = new Set(prev);
          isSaved ? next.add(businessId) : next.delete(businessId);
          return next;
        });
        toast.error('Could not update saved businesses');
        return;
      }

      toast.success(isSaved ? 'Business removed from saved' : 'Business saved');
    },
    [user, savedIds]
  );

  return { savedIds, loading, toggleSaved, isSaved: (id: string) => savedIds.has(id) };
};
