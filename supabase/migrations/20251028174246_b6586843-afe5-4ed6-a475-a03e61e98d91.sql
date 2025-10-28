-- Fix ambiguous column reference in generate_admin_verification_code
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
  SELECT admin_verification_codes.verification_code
    INTO existing_recent_code
  FROM public.admin_verification_codes
  WHERE admin_verification_codes.email = admin_email
    AND admin_verification_codes.used = false
    AND admin_verification_codes.expires_at > now()
    AND admin_verification_codes.created_at > now() - interval '90 seconds'
  ORDER BY admin_verification_codes.created_at DESC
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
  RETURNING admin_verification_codes.verification_code INTO insert_result;

  IF insert_result IS NOT NULL THEN
    RETURN insert_result;
  END IF;

  -- If insert conflicted, return the currently active code
  SELECT admin_verification_codes.verification_code
    INTO verification_code
  FROM public.admin_verification_codes
  WHERE admin_verification_codes.email = admin_email
    AND admin_verification_codes.used = false
    AND admin_verification_codes.expires_at > now()
  ORDER BY admin_verification_codes.created_at DESC
  LIMIT 1;

  RETURN verification_code;
END;
$$;