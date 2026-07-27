import { supabase } from '@/integrations/supabase/client';

/**
 * Called when an authenticated session has no Viralist profile (typically a
 * brand-new Google email used on the Sign In tab). Removes the orphan auth
 * user so no account is silently created, then clears the local session.
 */
export const discardOrphanSession = async () => {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      await supabase.functions.invoke('cleanup-orphan-google-user', {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch (e) {
    console.warn('Orphan Google account cleanup failed', e);
  }

  localStorage.removeItem('google_auth_intent');
  localStorage.removeItem('google_auth_account_type');
  localStorage.removeItem('signupUserType');

  try {
    await supabase.auth.signOut();
  } catch (e) {
    console.warn('Sign out of unregistered session failed', e);
  }
};
