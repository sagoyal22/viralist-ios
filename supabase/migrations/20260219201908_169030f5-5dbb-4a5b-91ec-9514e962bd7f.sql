
CREATE OR REPLACE FUNCTION public.activate_staff_account(p_invite_token text, p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  staff_record RECORD;
BEGIN
  -- Find the invited staff record by token
  SELECT * INTO staff_record
  FROM public.business_staff
  WHERE invite_token = p_invite_token
  AND status = 'invited';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid or already used invite token');
  END IF;

  -- Activate the staff record
  UPDATE public.business_staff
  SET 
    user_id = p_user_id,
    status = 'active',
    activated_at = now(),
    invite_token = NULL,
    updated_at = now()
  WHERE id = staff_record.id;

  RETURN jsonb_build_object(
    'success', true,
    'staff_id', staff_record.id,
    'business_id', staff_record.business_id
  );
END;
$$;
