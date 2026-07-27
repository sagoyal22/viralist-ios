import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

/**
 * Supabase sends the OAuth user back to the project's configured Site URL when the
 * `redirectTo` we asked for isn't on the allow-list. That drops brand-new signups on
 * the homepage instead of `/auth/callback`, so the account-type routing never runs.
 *
 * This gate detects a pending Google OAuth round-trip (intent stored before the
 * redirect, plus tokens/code in the returned URL) and forwards to `/auth/callback`
 * with the original params so the existing callback logic handles routing.
 */
const OAuthReturnGate = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const forwardedRef = useRef(false);

  useEffect(() => {
    if (forwardedRef.current) return;
    const intent = localStorage.getItem('google_auth_intent');
    if (!intent) return;

    // Already on a flow page that knows how to handle the return.
    if (location.pathname.startsWith('/auth/callback')) return;

    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.substring(1)
      : '';
    const hashParams = new URLSearchParams(hash);
    const search = new URLSearchParams(window.location.search);

    const hasTokens = !!hashParams.get('access_token') || !!search.get('code');

    const accountType = localStorage.getItem('google_auth_account_type');
    const params = new URLSearchParams({ mode: intent });
    if (accountType) params.set('type', accountType);
    if (search.get('code')) params.set('code', search.get('code')!);

    const forward = () => {
      forwardedRef.current = true;
      navigate(`/auth/callback?${params.toString()}${hash ? `#${hash}` : ''}`, {
        replace: true,
      });
    };

    if (hasTokens) {
      forward();
      return;
    }

    // The Supabase client may have already consumed the tokens from the URL.
    // If a session now exists with a pending OAuth intent, finish the routing.
    let cancelled = false;
    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data.session?.user) forward();
    });
    return () => {
      cancelled = true;
    };
  }, [location.pathname, navigate]);


  return null;
};

export default OAuthReturnGate;
