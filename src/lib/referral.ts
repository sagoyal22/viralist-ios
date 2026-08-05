import { supabase } from '@/integrations/supabase/client';

const REF_KEY = 'viralist_referral_code';
const REF_CLICKED_KEY = 'viralist_referral_clicked';

/** Extracts the ambassador code from a slug like "jane-doe-AB12CD" (code = last segment). */
export function codeFromSlug(slug: string): string {
  const parts = slug.trim().split('-').filter(Boolean);
  return (parts[parts.length - 1] || '').toUpperCase();
}

/** Reads ?ref= (or a /join/ slug) and persists it so attribution survives browsing. */
export function captureReferralCode(slug?: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const code = slug
      ? codeFromSlug(slug)
      : (params.get('ref') || '').trim().toUpperCase();
    if (code) {
      const existing = localStorage.getItem(REF_KEY);
      if (existing !== code) {
        localStorage.setItem(REF_KEY, code);
        localStorage.removeItem(REF_CLICKED_KEY);
      }
    }
    return getStoredReferralCode();
  } catch {
    return null;
  }
}


export function getStoredReferralCode(): string | null {
  try {
    return localStorage.getItem(REF_KEY);
  } catch {
    return null;
  }
}

export function clearStoredReferralCode() {
  try {
    localStorage.removeItem(REF_KEY);
    localStorage.removeItem(REF_CLICKED_KEY);
  } catch {}
}

/** Counts a link click at most once per stored code (no duplicates on repeat visits). */
export async function trackReferralClick() {
  const code = getStoredReferralCode();
  if (!code) return;
  try {
    if (localStorage.getItem(REF_CLICKED_KEY) === code) return;
    localStorage.setItem(REF_CLICKED_KEY, code);
    await supabase.rpc('track_ambassador_click', { p_code: code });
  } catch (e) {
    console.warn('[referral] click tracking failed', e);
  }
}

/** Attributes the signed-in user to the stored ambassador code. Safe to call repeatedly. */
export async function claimReferralIfAny() {
  const code = getStoredReferralCode();
  if (!code) return;
  try {
    const { data, error } = await supabase.rpc('claim_ambassador_referral', { p_code: code });
    if (error) return;
    const result = data as { success?: boolean; error?: string } | null;
    // Clear on success or on any permanent failure so we stop retrying.
    if (result?.success || result?.error) clearStoredReferralCode();
  } catch (e) {
    console.warn('[referral] claim failed', e);
  }
}

function slugifyName(name?: string | null) {
  return (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

/** Always a branded viralist.live link, e.g. https://viralist.live/join/jane-doe-AB12CD */
export function buildReferralLink(code: string, name?: string | null) {
  const namePart = slugifyName(name);
  const slug = namePart ? `${namePart}-${code}` : code;
  return `https://viralist.live/join/${slug}`;
}

