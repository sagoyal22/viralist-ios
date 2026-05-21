import posthog from 'posthog-js';

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const POSTHOG_HOST =
  (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ||
  'https://us.i.posthog.com';

let initialized = false;

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
] as const;

const UTM_STORAGE_KEY = 'viralist_attribution';

export type ViralistEvent =
  | 'page_viewed'
  | 'cta_clicked'
  | 'signup_started'
  | 'signup_completed'
  | 'profile_completed'
  | 'task_viewed'
  | 'task_started'
  | 'post_submitted'
  | 'post_approved'
  | 'reward_redeemed'
  | 'verification_email_clicked'
  | 'email_verified';

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  if (!POSTHOG_KEY) {
    console.warn('[analytics] VITE_POSTHOG_KEY missing — PostHog disabled');
    return;
  }
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    capture_pageview: false, // we send page_viewed manually on route change
    capture_pageleave: true,
    autocapture: true,
    person_profiles: 'identified_only',
    session_recording: { maskAllInputs: true },
  });
  initialized = true;
  captureUtmParams();
}

export function captureUtmParams() {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const attribution: Record<string, string> = {};
    UTM_KEYS.forEach((k) => {
      const v = params.get(k);
      if (v) attribution[k] = v;
    });
    if (Object.keys(attribution).length === 0) return;
    attribution.landing_path = window.location.pathname;
    attribution.referrer = document.referrer || '';
    attribution.captured_at = new Date().toISOString();
    localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(attribution));
    if (initialized) {
      posthog.register(attribution); // persist as super properties on every event
      posthog.people?.set?.(attribution);
    }
  } catch (e) {
    console.warn('[analytics] UTM capture failed', e);
  }
}

export function getStoredAttribution(): Record<string, string> {
  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function track(event: ViralistEvent, properties?: Record<string, any>) {
  if (!initialized) return;
  posthog.capture(event, { ...getStoredAttribution(), ...(properties || {}) });
}

export function identify(userId: string, traits?: Record<string, any>) {
  if (!initialized) return;
  posthog.identify(userId, { ...getStoredAttribution(), ...(traits || {}) });
}

export function resetAnalytics() {
  if (!initialized) return;
  posthog.reset();
}

export function trackPageView(path: string) {
  if (!initialized) return;
  posthog.capture('$pageview', { $current_url: window.location.href, path });
  track('page_viewed', { path });
}

export { posthog };
