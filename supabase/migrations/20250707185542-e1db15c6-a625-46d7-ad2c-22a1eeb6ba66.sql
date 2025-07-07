
-- Create a view to show user account types
CREATE OR REPLACE VIEW auth.users_extended_view AS
SELECT 
  u.id,
  u.email,
  u.created_at,
  u.updated_at,
  u.last_sign_in_at,
  u.email_confirmed_at,
  CASE 
    WHEN i.user_id IS NOT NULL THEN 'influencer'
    WHEN b.user_id IS NOT NULL THEN 'business'
    WHEN a.user_id IS NOT NULL THEN 'admin'
    ELSE 'unclassified'
  END as account_type,
  i.verification_status as influencer_verification_status,
  i.is_verified as influencer_is_verified,
  b.business_name,
  a.role as admin_role
FROM auth.users u
LEFT JOIN public.influencers i ON u.id = i.user_id
LEFT JOIN public.businesses b ON u.id = b.user_id
LEFT JOIN public.admin_users a ON u.id = a.user_id;

-- Update existing influencer records that have null verification_status to 'pending'
UPDATE public.influencers 
SET verification_status = 'pending'
WHERE verification_status IS NULL 
  AND is_verified = false;
