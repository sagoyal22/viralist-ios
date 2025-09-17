-- Remove automatic expiration from vouchers system
-- Add snapshot columns for business and task info
ALTER TABLE public.vouchers 
ADD COLUMN IF NOT EXISTS business_name_snapshot text,
ADD COLUMN IF NOT EXISTS business_city_snapshot text,
ADD COLUMN IF NOT EXISTS task_title_snapshot text;

-- Update status constraint to only allow active/redeemed
DO $$
BEGIN
  -- Drop existing constraint if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name='vouchers' AND constraint_name='vouchers_status_check'
  ) THEN
    ALTER TABLE public.vouchers DROP CONSTRAINT vouchers_status_check;
  END IF;
END$$;

ALTER TABLE public.vouchers
ADD CONSTRAINT vouchers_status_check
CHECK (status IN ('active', 'redeemed'));

-- Convert any expired vouchers back to active
UPDATE public.vouchers 
SET status = 'active' 
WHERE status NOT IN ('active', 'redeemed');

-- Update the create_voucher_on_approval trigger to store snapshots
CREATE OR REPLACE FUNCTION public.create_voucher_on_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  voucher_code text;
  task_business_id uuid;
  business_name_snap text;
  business_city_snap text;
  task_title_snap text;
BEGIN
  -- Only create voucher if status changed to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    
    -- Get business and task data for snapshots
    SELECT 
      t.business_id,
      b.business_name,
      b.location,
      t.title
    INTO 
      task_business_id,
      business_name_snap,
      business_city_snap,
      task_title_snap
    FROM tasks t
    JOIN businesses b ON b.id = t.business_id
    WHERE t.id = NEW.task_id;
    
    -- Generate voucher code
    voucher_code := 'VRL-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    
    -- Insert voucher with snapshots
    INSERT INTO public.vouchers (
      code,
      influencer_id,
      business_id,
      task_id,
      status,
      approved_at,
      business_name_snapshot,
      business_city_snapshot,
      task_title_snapshot
    ) VALUES (
      voucher_code,
      NEW.influencer_id,
      task_business_id,
      NEW.task_id,
      'active',
      COALESCE(NEW.reviewed_at, now()),
      business_name_snap,
      business_city_snap,
      task_title_snap
    );
    
    RAISE NOTICE 'Created voucher % for submission %', voucher_code, NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Update redeem_voucher function to remove expiry logic
CREATE OR REPLACE FUNCTION public.redeem_voucher(p_business_id uuid, p_code text, p_redeemed_by text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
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
  
  -- Check if status is not active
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
$$;

-- Remove the expire_old_vouchers function since we don't want auto-expiry
DROP FUNCTION IF EXISTS public.expire_old_vouchers();