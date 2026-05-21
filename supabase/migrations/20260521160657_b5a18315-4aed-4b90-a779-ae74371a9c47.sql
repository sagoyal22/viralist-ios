
CREATE OR REPLACE FUNCTION public.redeem_voucher(p_business_id uuid, p_code text, p_redeemed_by text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  voucher_record public.vouchers%ROWTYPE;
  outcome_text text;
  v_secs bigint;
BEGIN
  p_code := UPPER(TRIM(p_code));

  -- Admin test code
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

  SELECT * INTO voucher_record
  FROM public.vouchers
  WHERE code = p_code AND business_id = p_business_id AND status = 'active'
  ORDER BY created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF NOT FOUND THEN
    SELECT * INTO voucher_record
    FROM public.vouchers
    WHERE code = p_code
    ORDER BY CASE WHEN business_id = p_business_id THEN 0 ELSE 1 END, created_at ASC
    LIMIT 1;

    IF NOT FOUND THEN
      outcome_text := 'invalid';
      INSERT INTO public.voucher_redemptions (business_id, code, outcome, redeemed_by)
      VALUES (p_business_id, p_code, outcome_text, p_redeemed_by);
      RETURN jsonb_build_object('success', false, 'outcome', outcome_text,
        'message', 'We couldn''t find that code.');
    END IF;

    IF voucher_record.expires_at IS NOT NULL AND voucher_record.expires_at < now() THEN
      outcome_text := 'expired';
      INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
      VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
      RETURN jsonb_build_object('success', false, 'outcome', outcome_text,
        'message', 'This voucher code has expired and can no longer be redeemed.');
    END IF;

    IF voucher_record.business_id != p_business_id THEN
      outcome_text := 'wrong_business';
      INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
      VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
      RETURN jsonb_build_object('success', false, 'outcome', outcome_text,
        'message', 'This code belongs to a different business.');
    END IF;

    outcome_text := 'already_redeemed';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    RETURN jsonb_build_object('success', false, 'outcome', outcome_text,
      'message', 'This code was already used.',
      'redeemed_at', voucher_record.redeemed_at);
  END IF;

  IF voucher_record.expires_at IS NOT NULL AND voucher_record.expires_at < now() THEN
    UPDATE public.vouchers SET status = 'expired', updated_at = now()
    WHERE id = voucher_record.id AND status = 'active';
    outcome_text := 'expired';
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    RETURN jsonb_build_object('success', false, 'outcome', outcome_text,
      'message', 'This voucher code has expired and can no longer be redeemed.');
  END IF;

  UPDATE public.vouchers
    SET status = 'redeemed', redeemed_at = now(), redeemed_by = p_redeemed_by, updated_at = now()
    WHERE id = voucher_record.id;

  outcome_text := 'success';
  INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
  VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);

  IF voucher_record.reward_first_viewed_at IS NOT NULL THEN
    v_secs := EXTRACT(EPOCH FROM (now() - voucher_record.reward_first_viewed_at))::bigint;
  ELSE
    v_secs := NULL;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'outcome', outcome_text,
    'message', 'Code accepted and recorded.',
    'redeemed_at', now(),
    'voucher_id', voucher_record.id,
    'reward_first_viewed_at', voucher_record.reward_first_viewed_at,
    'time_to_redeem_seconds', v_secs
  );
END;
$function$;
