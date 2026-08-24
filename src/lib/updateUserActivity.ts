import { supabase } from '@/integrations/supabase/client';

export const updateUserActivity = async () => {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return;

    await supabase
      .from('influencers')
      .update({
        last_active_at: new Date().toISOString(),
        inactive_day2_sent_at: null,
      })
      .eq('user_id', session.user.id);

    console.log('[Activity] Updated last active time');
  } catch (error) {
    console.error('[Activity] Failed to update activity:', error);
  }
};