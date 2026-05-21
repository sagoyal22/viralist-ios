import posthog from 'posthog-js';

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const POSTHOG_HOST =
  (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ||
  'https://us.i.posthog.com';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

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
const TIMER_PREFIX = 'viralist_timer:';
const DEDUPE_PREFIX = 'viralist_dedupe:';
const LANDING_KEY = 'viralist_landing_at';
const DISTINCT_ID_KEY = 'viralist_analytics_distinct_id';

export type ViralistEvent =
  | 'page_viewed'
  | 'cta_clicked'
  | 'signup_started'
  | 'signup_completed'
  | 'profile_completed'
  | 'task_viewed'
  | 'post_submitted'
  | 'post_submission_failed'
  | 'post_approved'
  | 'reward_viewed'
  | 'reward_redeemed'
  | 'reward_redemption_failed'
  | 'verification_email_clicked'
  | 'homepage_scroll_depth'
  | 'time_landing_to_signup'
  | 'time_signup_to_profile_completed'
  | 'time_task_viewed_to_post_submitted'
  | 'time_post_submitted_to_reward_viewed'
  | 'time_reward_viewed_to_redeemed';

const RELAYED_EVENTS = new Set<ViralistEvent>([
  'post_submission_failed',
  'reward_redemption_failed',
  'time_reward_viewed_to_redeemed',
]);

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  if (!POSTHOG_KEY) {
    console.warn('[analytics] VITE_POSTHOG_KEY missing — PostHog disabled');
    return;
  }
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    person_profiles: 'identified_only',
    session_recording: { maskAllInputs: true },
  });
  initialized = true;
  captureUtmParams();
  captureLandingTimestamp();
}

function captureLandingTimestamp() {
  try {
    if (!localStorage.getItem(LANDING_KEY)) {
      localStorage.setItem(LANDING_KEY, String(Date.now()));
    }
  } catch {}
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
      posthog.register(attribution);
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

function getFallbackDistinctId(): string {
  try {
    const posthogId = posthog.get_distinct_id?.();
    if (posthogId) return posthogId;
    const stored = localStorage.getItem(DISTINCT_ID_KEY);
    if (stored) return stored;
    const generated = crypto.randomUUID();
    localStorage.setItem(DISTINCT_ID_KEY, generated);
    return generated;
  } catch {
    return `anonymous-${Date.now()}`;
  }
}

function newEventId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

function relayCriticalEvent(event: ViralistEvent, properties: Record<string, any>) {
  if (!RELAYED_EVENTS.has(event) || !SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  try {
    fetch(`${SUPABASE_URL}/functions/v1/posthog-relay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ event, distinct_id: getFallbackDistinctId(), properties }),
      keepalive: true,
    }).catch((error) => console.warn(`[analytics] relay failed for ${event}`, error));
  } catch (error) {
    console.warn(`[analytics] relay failed for ${event}`, error);
  }
}

export function track(event: ViralistEvent, properties?: Record<string, any>): boolean {
  const payload = { ...getStoredAttribution(), ...(properties || {}) };
  if (RELAYED_EVENTS.has(event) && !payload.$insert_id) {
    payload.$insert_id = `${event}:${newEventId()}`;
  }
  if (!initialized) {
    console.warn(`[analytics] skipped ${event} — PostHog not initialized`);
    relayCriticalEvent(event, { ...payload, relay_reason: 'posthog_not_initialized' });
    return false;
  }
  const result = posthog.capture(event, payload, { transport: 'sendBeacon' });
  if (result === undefined) {
    relayCriticalEvent(event, { ...payload, relay_reason: 'posthog_capture_returned_undefined' });
  } else {
    relayCriticalEvent(event, payload);
  }
  return true;
}

/** Fires `event` once per `dedupeKey` (persists across sessions). */
export function trackOnce(
  dedupeKey: string,
  event: ViralistEvent,
  properties?: Record<string, any>,
) {
  try {
    const k = DEDUPE_PREFIX + dedupeKey;
    if (localStorage.getItem(k)) return;
    const captured = track(event, properties);
    if (captured) localStorage.setItem(k, String(Date.now()));
    return captured;
  } catch {}
  return track(event, properties);
}

/** Stores a timestamp keyed by `key`. Safe to call multiple times (overwrites only if missing). */
export function startTiming(key: string, overwrite = false) {
  try {
    const k = TIMER_PREFIX + key;
    if (!overwrite && localStorage.getItem(k)) return;
    localStorage.setItem(k, String(Date.now()));
  } catch {}
}

/** Computes elapsed ms since startTiming(key), fires `event` with `duration_ms`/`duration_seconds`, then clears the timer. */
export function endTiming(
  key: string,
  event: ViralistEvent,
  properties?: Record<string, any>,
  fallbackStartedAt?: string | number | Date | null,
): boolean {
  try {
    const k = TIMER_PREFIX + key;
    const start = localStorage.getItem(k);
    if (!start) return trackDuration(event, fallbackStartedAt, properties);
    const startMs = parseInt(start, 10);
    if (!Number.isFinite(startMs)) {
      localStorage.removeItem(k);
      return trackDuration(event, fallbackStartedAt, properties);
    }
    const durationMs = Date.now() - startMs;
    const captured = track(event, {
      ...(properties || {}),
      duration_ms: durationMs,
      duration_seconds: Math.round(durationMs / 1000),
    });
    if (captured) localStorage.removeItem(k);
    return captured;
  } catch {}
  return false;
}

function getTimestampMs(value?: string | number | Date | null): number | null {
  if (!value) return null;
  const ms = value instanceof Date ? value.getTime() : typeof value === 'number' ? value : new Date(value).getTime();
  return Number.isFinite(ms) ? ms : null;
}

export function trackDuration(
  event: ViralistEvent,
  startedAt?: string | number | Date | null,
  properties?: Record<string, any>,
): boolean {
  const startMs = getTimestampMs(startedAt);
  if (!startMs) return false;
  const durationMs = Date.now() - startMs;
  if (!Number.isFinite(durationMs) || durationMs < 0) return false;
  return track(event, {
    ...(properties || {}),
    duration_ms: durationMs,
    duration_seconds: Math.round(durationMs / 1000),
  });
}

export function endTimingOnce(
  dedupeKey: string,
  key: string,
  event: ViralistEvent,
  properties?: Record<string, any>,
  fallbackStartedAt?: string | number | Date | null,
): boolean {
  try {
    const k = DEDUPE_PREFIX + dedupeKey;
    if (localStorage.getItem(k)) return false;
    const captured = endTiming(key, event, properties, fallbackStartedAt);
    if (captured) localStorage.setItem(k, String(Date.now()));
    return captured;
  } catch {
    return endTiming(key, event, properties, fallbackStartedAt);
  }
}

export function getLandingTimestamp(): number | null {
  try {
    const v = localStorage.getItem(LANDING_KEY);
    return v ? parseInt(v, 10) : null;
  } catch {
    return null;
  }
}

export function clearLandingTimestamp() {
  try { localStorage.removeItem(LANDING_KEY); } catch {}
}

export function trackLandingToSignupIntent(properties?: Record<string, any>): boolean {
  const landingAt = getLandingTimestamp();
  if (!landingAt) return false;
  const durationMs = Date.now() - landingAt;
  if (!Number.isFinite(durationMs) || durationMs < 0) return false;
  const captured = track('time_landing_to_signup', {
    ...(properties || {}),
    duration_ms: durationMs,
    duration_seconds: Math.round(durationMs / 1000),
  });
  if (captured) clearLandingTimestamp();
  return captured;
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
