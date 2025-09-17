-- First, add snapshot columns
ALTER TABLE public.vouchers 
ADD COLUMN IF NOT EXISTS business_name_snapshot text,
ADD COLUMN IF NOT EXISTS business_city_snapshot text,
ADD COLUMN IF NOT EXISTS task_title_snapshot text;

-- Update any non-standard status values to active first
UPDATE public.vouchers 
SET status = 'active' 
WHERE status NOT IN ('active', 'redeemed');

-- Drop existing constraint if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name='vouchers' AND constraint_name='vouchers_status_check'
  ) THEN
    ALTER TABLE public.vouchers DROP CONSTRAINT vouchers_status_check;
  END IF;
END$$;

-- Add new constraint with only active/redeemed
ALTER TABLE public.vouchers
ADD CONSTRAINT vouchers_status_check
CHECK (status IN ('active', 'redeemed'));

-- Remove the expire_old_vouchers function since we don't want auto-expiry
DROP FUNCTION IF EXISTS public.expire_old_vouchers();