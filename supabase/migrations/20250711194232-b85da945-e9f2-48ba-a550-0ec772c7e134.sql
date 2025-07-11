-- Update the specific user who was approved but not synced
UPDATE influencers 
SET verification_status = 'approved', is_verified = true, follows_viralist = true, pending_reason = null 
WHERE user_id = '135c9f12-b041-4c5e-a289-c9f9073367ac';

-- Add a function to ensure admin users can update influencer verification status
CREATE OR REPLACE FUNCTION public.admin_update_influencer_verification(
  target_user_id uuid,
  new_status text,
  is_verified_val boolean DEFAULT false,
  follows_viralist_val boolean DEFAULT false,
  reason_text text DEFAULT null
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the current user is an admin
  IF NOT EXISTS (
    SELECT 1 FROM admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  ) THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Update the influencer record
  UPDATE influencers 
  SET 
    verification_status = new_status::verification_status,
    is_verified = is_verified_val,
    follows_viralist = follows_viralist_val,
    pending_reason = reason_text
  WHERE user_id = target_user_id;

  RETURN FOUND;
END;
$$;