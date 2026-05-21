import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView, captureUtmParams } from '@/lib/analytics';

export const AnalyticsRouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    // Re-check UTMs in case they arrived on a deep link
    captureUtmParams();
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  return null;
};
