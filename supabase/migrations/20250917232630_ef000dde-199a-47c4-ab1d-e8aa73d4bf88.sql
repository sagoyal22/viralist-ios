-- First, populate snapshot data for existing vouchers that don't have it
UPDATE public.vouchers 
SET 
  business_name_snapshot = b.business_name,
  business_city_snapshot = b.location,
  task_title_snapshot = t.title
FROM tasks t
JOIN businesses b ON b.id = t.business_id
WHERE vouchers.task_id = t.id
  AND vouchers.business_id = b.id
  AND (vouchers.business_name_snapshot IS NULL 
       OR vouchers.business_city_snapshot IS NULL 
       OR vouchers.task_title_snapshot IS NULL);

-- Update RLS policies for vouchers to allow influencers to read all voucher data
CREATE POLICY "Influencers can view all their voucher data"
ON public.vouchers 
FOR SELECT 
TO authenticated
USING (auth.uid() = influencer_id);

-- Drop the old policy if it exists
DROP POLICY IF EXISTS "Influencers can view their active vouchers" ON public.vouchers;