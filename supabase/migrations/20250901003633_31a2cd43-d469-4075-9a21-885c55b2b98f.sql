-- Update redeem_voucher function to remove time-based expiry logic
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
  
  -- Lock and get the voucher
  SELECT * INTO voucher_record
  FROM public.vouchers 
  WHERE code = p_code
  FOR UPDATE;
  
  -- Check if voucher exists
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
  
  -- Check if already redeemed
  IF voucher_record.status = 'redeemed' THEN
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
  
  -- Check if voided
  IF voucher_record.status = 'void' THEN
    outcome_text := 'void';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    
    RETURN jsonb_build_object(
      'success', false,
      'outcome', outcome_text,
      'message', 'This code has been voided.'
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
  
  -- Check if status is not active (could be expired from legacy)
  IF voucher_record.status != 'active' THEN
    outcome_text := 'invalid';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    
    RETURN jsonb_build_object(
      'success', false,
      'outcome', outcome_text,
      'message', 'This code is no longer valid.'
    );
  END IF;
  
  -- Success - redeem the voucher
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