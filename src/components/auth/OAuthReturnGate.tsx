import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { getGoogleOAuthAccountType, getGoogleOAuthIntent } from '@/lib/oauthIntent';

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
  const { user, loading } = useAuth();

  const forwardedRef = useRef(false);

  useEffect(() => {
    if (forwardedRef.current) return;
    const intent = getGoogleOAuthIntent();

    // Already on a flow page that knows how to handle the return.
    if (location.pathname.startsWith('/auth/callback')) return;

    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.substring(1)
      : '';
    const hashParams = new URLSearchParams(hash);
    const search = new URLSearchParams(window.location.search);

    const hasTokens = !!hashParams.get('access_token') || !!search.get('code');
    const hasFallbackHash = window.location.href.endsWith('#');
    const hasGoogleIdentity =
      user?.app_metadata?.provider === 'google' ||
      user?.identities?.some((identity) => identity.provider === 'google') === true;

    // If Supabase dropped a signed-in Google user on the homepage with the bare `#`
    // fallback, forward even when no intent is readable: storage/cookies are
    // origin-scoped and get lost whenever Supabase returns to the Site URL instead of
    // the origin the user started the flow on. Scoped to `/#` so normal browsing by a
    // signed-in Google user is never hijacked.
    const strandedGoogleUser =
      hasGoogleIdentity && hasFallbackHash && location.pathname === '/';
    if (!intent && !hasTokens && !strandedGoogleUser) return;
    console.log('[OAuthReturnGate] detected OAuth return', {
      intent,
      hasTokens,
      strandedGoogleUser,
      pathname: location.pathname,
    });

    const accountType = getGoogleOAuthAccountType();
    const params = new URLSearchParams({ mode: intent || 'sign_in' });
    if (accountType) params.set('type', accountType);
    const code = search.get('code');
    if (code) params.set('code', code);

    const forward = () => {
      forwardedRef.current = true;
      console.log('[OAuthReturnGate] Forwarding OAuth return to /auth/callback');
      navigate(`/auth/callback?${params.toString()}${hash ? `#${hash}` : ''}`, {
        replace: true,
      });
    };

    if (hasTokens) {
      forward();
      return;
    }

    // Supabase often consumes hash tokens, stores the session, and leaves the URL at
    // `/#` before React has a chance to render. Re-run when AuthProvider receives
    // SIGNED_IN so this fallback does not depend on the first getSession() timing.
    if (user && hasGoogleIdentity) {
      forward();
      return;
    }

    if (loading) return;

    // The Supabase client may have already consumed the tokens from the URL.
    // If a session now exists with a pending OAuth intent, finish the routing.
    let cancelled = false;
    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user;
      const sessionHasGoogleIdentity =
        sessionUser?.app_metadata?.provider === 'google' ||
        sessionUser?.identities?.some((identity) => identity.provider === 'google') === true;
      if (!cancelled && sessionUser && sessionHasGoogleIdentity) forward();
    });
    return () => {
      cancelled = true;
    };
  }, [location.pathname, navigate, user, loading]);


  return null;
};

export default OAuthReturnGate;
