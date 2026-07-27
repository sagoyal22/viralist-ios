type GoogleAuthMode = 'sign_in' | 'sign_up';
type GoogleAccountType = 'influencer' | 'business';

const GOOGLE_AUTH_INTENT_KEY = 'google_auth_intent';
const GOOGLE_AUTH_ACCOUNT_TYPE_KEY = 'google_auth_account_type';
const GOOGLE_AUTH_MODE_SESSION_KEY = 'googleAuthMode';
const SIGNUP_USER_TYPE_KEY = 'signupUserType';
const COOKIE_MAX_AGE_SECONDS = 10 * 60;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

const normalizeMode = (value: string | null): GoogleAuthMode | null => {
  if (value === 'sign_in' || value === 'sign_up') return value;
  return null;
};

const normalizeAccountType = (value: string | null): GoogleAccountType | null => {
  if (value === 'influencer' || value === 'business') return value;
  return null;
};

const getStorageItem = (storage: Storage | undefined, key: string) => {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

const setStorageItem = (storage: Storage | undefined, key: string, value: string) => {
  try {
    storage?.setItem(key, value);
  } catch {
    // Storage can be unavailable in restrictive browser modes.
  }
};

const removeStorageItem = (storage: Storage | undefined, key: string) => {
  try {
    storage?.removeItem(key);
  } catch {
    // Storage can be unavailable in restrictive browser modes.
  }
};

const getCookie = (name: string) => {
  if (!isBrowser()) return null;
  const cookie = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  if (!cookie) return null;
  return decodeURIComponent(cookie.slice(name.length + 1));
};

const writeCookie = (name: string, value: string, maxAgeSeconds: number, domain?: string) => {
  if (!isBrowser()) return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const domainPart = domain ? `; domain=${domain}` : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secure}${domainPart}`;
};

const writeCookieForCurrentDomain = (name: string, value: string, maxAgeSeconds: number) => {
  if (!isBrowser()) return;
  writeCookie(name, value, maxAgeSeconds);

  const hostname = window.location.hostname;
  if (hostname === 'viralist.live' || hostname.endsWith('.viralist.live')) {
    writeCookie(name, value, maxAgeSeconds, '.viralist.live');
  }
};

export const persistGoogleOAuthIntent = (mode: GoogleAuthMode, accountType?: GoogleAccountType | null) => {
  if (!isBrowser()) return;

  setStorageItem(window.sessionStorage, GOOGLE_AUTH_MODE_SESSION_KEY, mode);
  setStorageItem(window.localStorage, GOOGLE_AUTH_INTENT_KEY, mode);
  writeCookieForCurrentDomain(GOOGLE_AUTH_INTENT_KEY, mode, COOKIE_MAX_AGE_SECONDS);

  if (mode === 'sign_up' && accountType) {
    setStorageItem(window.localStorage, GOOGLE_AUTH_ACCOUNT_TYPE_KEY, accountType);
    setStorageItem(window.localStorage, SIGNUP_USER_TYPE_KEY, accountType);
    writeCookieForCurrentDomain(GOOGLE_AUTH_ACCOUNT_TYPE_KEY, accountType, COOKIE_MAX_AGE_SECONDS);
  } else {
    removeStorageItem(window.localStorage, GOOGLE_AUTH_ACCOUNT_TYPE_KEY);
    writeCookieForCurrentDomain(GOOGLE_AUTH_ACCOUNT_TYPE_KEY, '', 0);
  }
};

export const getGoogleOAuthIntent = () => {
  if (!isBrowser()) return null;
  return normalizeMode(
    getStorageItem(window.localStorage, GOOGLE_AUTH_INTENT_KEY) ||
      getStorageItem(window.sessionStorage, GOOGLE_AUTH_MODE_SESSION_KEY) ||
      getCookie(GOOGLE_AUTH_INTENT_KEY),
  );
};

export const getGoogleOAuthAccountType = () => {
  if (!isBrowser()) return null;
  return normalizeAccountType(
    getCookie(GOOGLE_AUTH_ACCOUNT_TYPE_KEY) ||
      getStorageItem(window.localStorage, GOOGLE_AUTH_ACCOUNT_TYPE_KEY) ||
      getStorageItem(window.localStorage, SIGNUP_USER_TYPE_KEY),
  );
};

export const clearGoogleOAuthIntent = () => {
  if (!isBrowser()) return;
  removeStorageItem(window.sessionStorage, GOOGLE_AUTH_MODE_SESSION_KEY);
  removeStorageItem(window.localStorage, GOOGLE_AUTH_INTENT_KEY);
  removeStorageItem(window.localStorage, GOOGLE_AUTH_ACCOUNT_TYPE_KEY);
  writeCookieForCurrentDomain(GOOGLE_AUTH_INTENT_KEY, '', 0);
  writeCookieForCurrentDomain(GOOGLE_AUTH_ACCOUNT_TYPE_KEY, '', 0);
};