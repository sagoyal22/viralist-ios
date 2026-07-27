import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

/**
 * Guards routes that require a real Viralist account. A Supabase session alone is
 * not enough: Google OAuth creates an auth.users row for brand-new emails, so we
 * verify an application profile (influencer / business / active staff) exists.
 */
const RequireProfile = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      if (loading) return;

      if (!user) {
        navigate('/auth', { replace: true });
        return;
      }

      try {
        const [influencer, business, staff] = await Promise.all([
          supabase.from('influencers').select('id').eq('user_id', user.id).maybeSingle(),
          supabase.from('businesses').select('id').eq('user_id', user.id).limit(1),
          supabase
            .from('business_staff')
            .select('id')
            .eq('user_id', user.id)
            .eq('status', 'active')
            .maybeSingle(),
        ]);

        const hasProfile =
          !!influencer.data || !!(business.data && business.data[0]) || !!staff.data;

        if (cancelled) return;

        if (hasProfile) {
          setAllowed(true);
          setChecking(false);
          return;
        }

        // Authenticated but not a Viralist account — drop the session.
        localStorage.removeItem('google_auth_intent');
        localStorage.removeItem('google_auth_account_type');
        localStorage.removeItem('signupUserType');
        await supabase.auth.signOut();
        navigate('/auth?tab=signup&reason=no_account', { replace: true });
      } catch (e) {
        console.error('Profile guard check failed:', e);
        if (!cancelled) {
          setChecking(false);
          navigate('/auth', { replace: true });
        }
      }
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [user, loading, navigate]);

  if (loading || checking || !allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
      </div>
    );
  }

  return <>{children}</>;
};

export default RequireProfile;
