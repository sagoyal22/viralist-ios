import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { captureReferralCode, trackReferralClick, claimReferralIfAny } from '@/lib/referral';

/** Captures ?ref= codes on any route and attributes them once the user is signed in. */
export const ReferralTracker = () => {
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const code = captureReferralCode();
    if (code) trackReferralClick();
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (user?.id) claimReferralIfAny();
  }, [user?.id]);

  return null;
};
