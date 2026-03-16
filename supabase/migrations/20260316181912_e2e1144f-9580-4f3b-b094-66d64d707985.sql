
-- 1. Drop the existing unique constraint on vouchers.code
ALTER TABLE public.vouchers DROP CONSTRAINT IF EXISTS vouchers_code_key;

-- 2. Add a partial unique index ONLY for VRL codes (codes starting with 'VRL-')
--    Custom business codes can be duplicated across multiple influencers
CREATE UNIQUE INDEX IF NOT EXISTS vouchers_vrl_code_unique
  ON public.vouchers(code)
  WHERE code LIKE 'VRL-%';

-- 3. Update the redeem_voucher function to handle multiple vouchers with the same custom code
CREATE OR REPLACE FUNCTION public.redeem_voucher(p_business_id uuid, p_code text, p_redeemed_by text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  voucher_record public.vouchers%ROWTYPE;
  result jsonb;
  outcome_text text;
BEGIN
  -- Normalize the code
  p_code := UPPER(TRIM(p_code));
  
  -- Admin test code: always succeeds, logs as test
  IF p_code = 'VRL-TEST00' THEN
    outcome_text := 'success';
    INSERT INTO public.voucher_redemptions (business_id, code, outcome, redeemed_by)
    VALUES (p_business_id, p_code, outcome_text, COALESCE(p_redeemed_by, 'ADMIN-TEST'));
    
    RETURN jsonb_build_object(
      'success', true,
      'outcome', outcome_text,
      'message', 'Test code accepted (admin test mode).',
      'redeemed_at', now()
    );
  END IF;
  
  -- Lock and get the voucher
  -- For custom (non-VRL) codes, multiple vouchers may share the same code.
  -- Pick an active one for this business first; if none active, pick any for status reporting.
  SELECT * INTO voucher_record
  FROM public.vouchers 
  WHERE code = p_code
    AND business_id = p_business_id
    AND status = 'active'
  ORDER BY created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  -- If no active voucher found for this business, check for any voucher with this code
  IF NOT FOUND THEN
    -- Check if it exists at all (for better error messages)
    SELECT * INTO voucher_record
    FROM public.vouchers
    WHERE code = p_code
    ORDER BY
      CASE WHEN business_id = p_business_id THEN 0 ELSE 1 END,
      created_at ASC
    LIMIT 1;

    IF NOT FOUND THEN
      outcome_text := 'invalid';
      INSERT INTO public.voucher_redemptions (business_id, code, outcome, redeemed_by)
      VALUES (p_business_id, p_code, outcome_text, p_redeemed_by);
      
      RETURN jsonb_build_object(
        'success', false,
        'outcome', outcome_text,
        'message', 'We couldn''t find that code.'
      );
    END IF;

    -- Check if expired
    IF voucher_record.expires_at IS NOT NULL AND voucher_record.expires_at < now() THEN
      outcome_text := 'expired';
      INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
      VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
      
      RETURN jsonb_build_object(
        'success', false,
        'outcome', outcome_text,
        'message', 'This voucher code has expired and can no longer be redeemed.'
      );
    END IF;

    -- Check if wrong business
    IF voucher_record.business_id != p_business_id THEN
      outcome_text := 'wrong_business';
      INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
      VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
      
      RETURN jsonb_build_object(
        'success', false,
        'outcome', outcome_text,
        'message', 'This code belongs to a different business.'
      );
    END IF;

    -- Must be already redeemed (all active vouchers were locked or redeemed)
    outcome_text := 'already_redeemed';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    
    RETURN jsonb_build_object(
      'success', false,
      'outcome', outcome_text,
      'message', 'This code was already used.',
      'redeemed_at', voucher_record.redeemed_at
    );
  END IF;

  -- We have an active voucher record locked for this business

  -- Check if expired
  IF voucher_record.expires_at IS NOT NULL AND voucher_record.expires_at < now() THEN
    UPDATE public.vouchers SET status = 'expired', updated_at = now()
    WHERE id = voucher_record.id AND status = 'active';

    outcome_text := 'expired';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    
    RETURN jsonb_build_object(
      'success', false,
      'outcome', outcome_text,
      'message', 'This voucher code has expired and can no longer be redeemed.'
    );
  END IF;
  
  -- Success - redeem this voucher instance
  UPDATE public.vouchers 
  SET 
    status = 'redeemed',
    redeemed_at = now(),
    redeemed_by = p_redeemed_by,
    updated_at = now()
  WHERE id = voucher_record.id;
  
  outcome_text := 'success';
  INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
  VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
  
  RETURN jsonb_build_object(
    'success', true,
    'outcome', outcome_text,
    'message', 'Code accepted and recorded.',
    'redeemed_at', now(),
    'voucher_id', voucher_record.id
  );
END;
$function$;
