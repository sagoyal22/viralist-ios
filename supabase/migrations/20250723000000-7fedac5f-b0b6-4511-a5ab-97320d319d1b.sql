-- Enable RLS on tables that are missing it
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_queue ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies for these tables
CREATE POLICY "Only admins can manage audit logs" ON public.admin_audit_log
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);

CREATE POLICY "Public QR scans for analytics" ON public.qr_scans
FOR SELECT USING (true);

CREATE POLICY "Only admins can manage user warnings" ON public.user_warnings
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);

CREATE POLICY "Only verified influencers can view their post monitoring" ON public.post_monitoring
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.task_submissions ts
    JOIN public.influencers i ON i.user_id = ts.influencer_id
    WHERE ts.id = post_monitoring.submission_id
    AND i.user_id = auth.uid()
    AND (i.is_verified = true OR i.verification_status = 'approved')
  )
);

CREATE POLICY "Business owners can view their analytics" ON public.business_analytics
FOR SELECT USING (
  business_id IN (
    SELECT id FROM businesses WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Only admins can manage verification queue" ON public.verification_queue
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);