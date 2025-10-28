-- Enable crypto if needed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Unique partial index: one active (unused) code per email
DROP INDEX IF EXISTS uniq_active_code_per_email;
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_code_per_email
ON public.admin_verification_codes(email)
WHERE used = false;

-- 2) Helpful index for expiry-based checks/cleanup
CREATE INDEX IF NOT EXISTS idx_admin_verification_codes_expires_at
ON public.admin_verification_codes(expires_at);

-- 3) Ensure used_at exists for proper audit trail
ALTER TABLE public.admin_verification_codes
  ADD COLUMN IF NOT EXISTS used_at timestamptz;

-- 4) Idempotent, concurrency-safe, crypto-secure generator
CREATE OR REPLACE FUNCTION public.generate_admin_verification_code(admin_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  existing_recent_code text;
  verification_code text;
  insert_result text;
BEGIN
  -- Serialize concurrent requests for the same email
  PERFORM pg_advisory_xact_lock(hashtext(admin_email));

  -- Per-email cleanup: mark expired codes as used before proceeding
  UPDATE public.admin_verification_codes
  SET used = true, used_at = now()
  WHERE email = admin_email
    AND used = false
    AND expires_at <= now();

  -- Idempotency: if a recent unused code exists (90s), return it
  SELECT verification_code
    INTO existing_recent_code
  FROM public.admin_verification_codes
  WHERE email = admin_email
    AND used = false
    AND expires_at > now()
    AND created_at > now() - interval '90 seconds'
  ORDER BY created_at DESC
  LIMIT 1;

  IF existing_recent_code IS NOT NULL THEN
    RETURN existing_recent_code;
  END IF;

  -- Crypto-secure 6-digit code with leading zeros
  SELECT lpad(
           (mod(
              abs(('x'||substr(encode(gen_random_bytes(4),'hex'),1,8))::bit(32)::bigint),
              1000000
           ))::text,
           6,
           '0'
         )
    INTO verification_code;

  -- Insert new code (10-minute expiry); partial unique index prevents duplicates
  INSERT INTO public.admin_verification_codes (email, verification_code, expires_at)
  VALUES (admin_email, verification_code, now() + interval '10 minutes')
  ON CONFLICT DO NOTHING
  RETURNING verification_code INTO insert_result;

  IF insert_result IS NOT NULL THEN
    RETURN insert_result;
  END IF;

  -- If insert conflicted, return the currently active code
  SELECT verification_code
    INTO verification_code
  FROM public.admin_verification_codes
  WHERE email = admin_email
    AND used = false
    AND expires_at > now()
  ORDER BY created_at DESC
  LIMIT 1;

  RETURN verification_code;
END;
$$;

-- 5) Atomic verification + mark used
CREATE OR REPLACE FUNCTION public.verify_admin_code(admin_email text, submitted_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  rows_updated integer;
BEGIN
  UPDATE public.admin_verification_codes
  SET used = true, used_at = now()
  WHERE email = admin_email
    AND verification_code = submitted_code
    AND used = false
    AND expires_at > now()
  RETURNING 1 INTO rows_updated;

  RETURN COALESCE(rows_updated, 0) > 0;
END;
$$;

-- 6) Tighten permissions for SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.generate_admin_verification_code(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.verify_admin_code(text, text) FROM PUBLIC;

-- Prefer granting only to your server-side role (Edge Function / service role).
-- Replace role name below with your actual role if different.
GRANT EXECUTE ON FUNCTION public.generate_admin_verification_code(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.verify_admin_code(text, text) TO service_role;

-- If you must expose via PostgREST to logged-in users instead, swap 'service_role' for 'authenticated' instead
-- (less secure, rely on RLS and RPC policies if you choose this).