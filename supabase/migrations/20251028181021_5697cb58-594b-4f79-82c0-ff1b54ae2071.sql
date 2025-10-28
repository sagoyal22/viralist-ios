-- Fix ambiguous variable/column conflict in code generator
CREATE OR REPLACE FUNCTION public.generate_admin_verification_code(admin_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  existing_recent_code text;
  v_code text; -- renamed to avoid ambiguity with table column name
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
  SELECT avc.verification_code
    INTO existing_recent_code
  FROM public.admin_verification_codes avc
  WHERE avc.email = admin_email
    AND avc.used = false
    AND avc.expires_at > now()
    AND avc.created_at > now() - interval '90 seconds'
  ORDER BY avc.created_at DESC
  LIMIT 1;

  IF existing_recent_code IS NOT NULL THEN
    RETURN existing_recent_code;
  END IF;

  -- Portable 6-digit code with leading zeros (non-crypto)
  SELECT lpad(CAST(floor(random()*1000000) AS integer)::text, 6, '0')
    INTO v_code;

  -- Insert new code (10-minute expiry); partial unique index prevents duplicates
  INSERT INTO public.admin_verification_codes (email, verification_code, expires_at)
  VALUES (admin_email, v_code, now() + interval '10 minutes')
  ON CONFLICT DO NOTHING
  RETURNING admin_verification_codes.verification_code INTO insert_result;

  IF insert_result IS NOT NULL THEN
    RETURN insert_result;
  END IF;

  -- If insert conflicted, return the currently active code
  SELECT avc.verification_code
    INTO v_code
  FROM public.admin_verification_codes avc
  WHERE avc.email = admin_email
    AND avc.used = false
    AND avc.expires_at > now()
  ORDER BY avc.created_at DESC
  LIMIT 1;

  RETURN v_code;
END;
$$;