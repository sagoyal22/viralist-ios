-- Create business suspension audit table
CREATE TABLE IF NOT EXISTS public.business_suspension_audit (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id uuid NOT NULL,
  admin_user_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('suspend', 'delete', 'email_sent')),
  reason text,
  business_name_snapshot text,
  business_email_snapshot text,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on audit table
ALTER TABLE public.business_suspension_audit ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY business_suspension_audit_admin_only
  ON public.business_suspension_audit
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users 
      WHERE user_id = auth.uid() 
      AND role IN ('developer', 'moderator')
    )
  );

-- Create business suspension function
CREATE OR REPLACE FUNCTION public.suspend_business(
  p_business_id uuid,
  p_admin_user_id uuid,
  p_reason text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  business_record RECORD;
  result jsonb;
BEGIN
  -- Check admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = p_admin_user_id 
    AND role IN ('developer', 'moderator')
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  -- Get business details for audit
  SELECT * INTO business_record
  FROM public.businesses 
  WHERE id = p_business_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Business not found');
  END IF;

  -- Add suspension columns if they don't exist
  BEGIN
    ALTER TABLE public.businesses 
    ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
    ADD COLUMN IF NOT EXISTS suspended_at timestamptz,
    ADD COLUMN IF NOT EXISTS suspended_reason text,
    ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
    
    -- Add constraint if it doesn't exist
    BEGIN
      ALTER TABLE public.businesses
        ADD CONSTRAINT businesses_status_valid_chk
        CHECK (status IN ('active','suspended'));
    EXCEPTION WHEN duplicate_object THEN
      -- Constraint already exists, ignore
    END;
  EXCEPTION WHEN OTHERS THEN
    -- Columns may already exist, continue
  END;

  -- Suspend the business
  UPDATE public.businesses 
  SET 
    status = 'suspended',
    suspended_at = now(),
    suspended_reason = p_reason
  WHERE id = p_business_id;

  -- Log the suspension
  INSERT INTO public.business_suspension_audit (
    business_id,
    admin_user_id, 
    action,
    reason,
    business_name_snapshot,
    details
  ) VALUES (
    p_business_id,
    p_admin_user_id,
    'suspend',
    p_reason,
    business_record.business_name,
    jsonb_build_object('suspended_at', now())
  );

  RETURN jsonb_build_object('success', true, 'business_name', business_record.business_name);
END;
$$;

-- Create business deletion function 
CREATE OR REPLACE FUNCTION public.delete_suspended_business(
  p_business_id uuid,
  p_admin_user_id uuid
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  business_record RECORD;
BEGIN
  -- Check admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = p_admin_user_id 
    AND role IN ('developer', 'moderator')
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  -- Get business for audit before deletion
  SELECT * INTO business_record
  FROM public.businesses 
  WHERE id = p_business_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Business not found');
  END IF;

  -- Log deletion action
  INSERT INTO public.business_suspension_audit (
    business_id,
    admin_user_id,
    action,
    business_name_snapshot,
    details
  ) VALUES (
    p_business_id,
    p_admin_user_id,
    'delete',
    business_record.business_name,
    jsonb_build_object('deleted_at', now())
  );

  -- Delete business and related data
  DELETE FROM public.task_submissions 
  WHERE task_id IN (SELECT id FROM public.tasks WHERE business_id = p_business_id);
  
  DELETE FROM public.tasks WHERE business_id = p_business_id;
  DELETE FROM public.qr_codes WHERE business_id = p_business_id;  
  DELETE FROM public.business_analytics WHERE business_id = p_business_id;
  DELETE FROM public.qr_scans_daily WHERE business_id = p_business_id;
  DELETE FROM public.vouchers WHERE business_id = p_business_id;
  DELETE FROM public.voucher_redemptions WHERE business_id = p_business_id;
  DELETE FROM public.businesses WHERE id = p_business_id;

  RETURN jsonb_build_object('success', true, 'business_name', business_record.business_name);
END;
$$;