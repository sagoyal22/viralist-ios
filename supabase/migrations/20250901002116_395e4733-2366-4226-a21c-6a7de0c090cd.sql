-- Create vouchers table to track reward codes
CREATE TABLE public.vouchers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  influencer_id uuid NOT NULL,
  business_id uuid NOT NULL,
  task_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'redeemed', 'expired', 'void')),
  approved_at timestamp with time zone NOT NULL DEFAULT now(),
  redeemed_at timestamp with time zone,
  redeemed_by text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create voucher_redemptions audit log table
CREATE TABLE public.voucher_redemptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  voucher_id uuid,
  business_id uuid NOT NULL,
  code text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('success', 'already_redeemed', 'invalid', 'wrong_business', 'expired')),
  redeemed_by text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voucher_redemptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vouchers
CREATE POLICY "Influencers can view their active vouchers" 
ON public.vouchers 
FOR SELECT 
USING (auth.uid() = influencer_id AND status = 'active');

CREATE POLICY "Business owners can view vouchers for their business" 
ON public.vouchers 
FOR SELECT 
USING (business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid()));

-- RLS Policies for voucher_redemptions  
CREATE POLICY "Business owners can view redemptions for their business" 
ON public.voucher_redemptions 
FOR SELECT 
USING (business_id IN (SELECT id FROM businesses WHERE user_id = auth.uid()));

-- Create voucher redemption function
CREATE OR REPLACE FUNCTION public.redeem_voucher(
  p_business_id uuid,
  p_code text,
  p_redeemed_by text DEFAULT NULL
)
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
  
  -- Check if expired (24 hours from approved_at)
  IF voucher_record.approved_at + interval '24 hours' < now() THEN
    outcome_text := 'expired';
    
    -- Mark voucher as expired
    UPDATE public.vouchers 
    SET status = 'expired', updated_at = now()
    WHERE id = voucher_record.id;
    
    INSERT INTO public.voucher_redemptions (voucher_id, business_id, code, outcome, redeemed_by)
    VALUES (voucher_record.id, p_business_id, p_code, outcome_text, p_redeemed_by);
    
    RETURN jsonb_build_object(
      'success', false,
      'outcome', outcome_text,
      'message', 'This code has expired.'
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