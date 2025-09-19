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

-- Add RLS policies for all business-related tables to hide suspended/deleted businesses

-- Tasks table
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tasks_hide_suspended_businesses ON public.tasks;
CREATE POLICY tasks_hide_suspended_businesses
  ON public.tasks
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = tasks.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );

-- QR Codes table  
DROP POLICY IF EXISTS qr_codes_hide_suspended_businesses ON public.qr_codes;
CREATE POLICY qr_codes_hide_suspended_businesses
  ON public.qr_codes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = qr_codes.business_id
        AND b.status = 'active' 
        AND b.deleted_at IS NULL
    )
  );

-- Business Analytics table
DROP POLICY IF EXISTS business_analytics_hide_suspended ON public.business_analytics;
CREATE POLICY business_analytics_hide_suspended
  ON public.business_analytics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_analytics.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );

-- QR Scans Daily table
DROP POLICY IF EXISTS qr_scans_daily_hide_suspended ON public.qr_scans_daily;
CREATE POLICY qr_scans_daily_hide_suspended
  ON public.qr_scans_daily
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = qr_scans_daily.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );

-- Vouchers table
DROP POLICY IF EXISTS vouchers_hide_suspended_businesses ON public.vouchers;
CREATE POLICY vouchers_hide_suspended_businesses
  ON public.vouchers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = vouchers.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );

-- Voucher Redemptions table
DROP POLICY IF EXISTS voucher_redemptions_hide_suspended ON public.voucher_redemptions;
CREATE POLICY voucher_redemptions_hide_suspended
  ON public.voucher_redemptions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = voucher_redemptions.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );