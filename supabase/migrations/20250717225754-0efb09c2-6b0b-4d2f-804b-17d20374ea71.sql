-- Create QR scans tracking table
CREATE TABLE IF NOT EXISTS public.qr_scans_daily (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID NOT NULL,
  scan_date DATE NOT NULL DEFAULT CURRENT_DATE,
  scan_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(business_id, scan_date)
);

-- Enable RLS
ALTER TABLE public.qr_scans_daily ENABLE ROW LEVEL SECURITY;

-- Create policies for QR scans daily
CREATE POLICY "Business owners can view their QR scan data" 
ON public.qr_scans_daily 
FOR SELECT 
USING (business_id IN (
  SELECT id FROM businesses WHERE user_id = auth.uid()
));

CREATE POLICY "Business owners can insert their QR scan data" 
ON public.qr_scans_daily 
FOR INSERT 
WITH CHECK (business_id IN (
  SELECT id FROM businesses WHERE user_id = auth.uid()
));

CREATE POLICY "Business owners can update their QR scan data" 
ON public.qr_scans_daily 
FOR UPDATE 
USING (business_id IN (
  SELECT id FROM businesses WHERE user_id = auth.uid()
));

-- Create function to increment QR scan count
CREATE OR REPLACE FUNCTION public.increment_qr_scan(target_business_id UUID)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.qr_scans_daily (business_id, scan_date, scan_count)
  VALUES (target_business_id, CURRENT_DATE, 1)
  ON CONFLICT (business_id, scan_date)
  DO UPDATE SET 
    scan_count = qr_scans_daily.scan_count + 1,
    updated_at = now();
END;
$$;

-- Create function to get business analytics data
CREATE OR REPLACE FUNCTION public.get_business_analytics(target_business_id UUID)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
  qr_scans_30_days jsonb;
  tasks_completed_30_days jsonb;
  top_influencers jsonb;
  top_tasks jsonb;
  recent_content jsonb;
  growth_metrics jsonb;
  current_month_start date;
  last_month_start date;
  last_month_end date;
BEGIN
  current_month_start := date_trunc('month', CURRENT_DATE)::date;
  last_month_start := (date_trunc('month', CURRENT_DATE) - interval '1 month')::date;
  last_month_end := (current_month_start - interval '1 day')::date;

  -- Get QR scans for last 30 days
  SELECT jsonb_agg(
    jsonb_build_object(
      'date', scan_date,
      'scans', scan_count
    ) ORDER BY scan_date
  ) INTO qr_scans_30_days
  FROM public.qr_scans_daily
  WHERE business_id = target_business_id
    AND scan_date >= (CURRENT_DATE - interval '30 days');

  -- Get tasks completed for last 30 days
  SELECT jsonb_agg(
    jsonb_build_object(
      'date', DATE(ts.reviewed_at),
      'count', COUNT(*)
    ) ORDER BY DATE(ts.reviewed_at)
  ) INTO tasks_completed_30_days
  FROM public.task_submissions ts
  JOIN public.tasks t ON ts.task_id = t.id
  WHERE t.business_id = target_business_id
    AND ts.status = 'approved'
    AND ts.reviewed_at >= (CURRENT_DATE - interval '30 days')
  GROUP BY DATE(ts.reviewed_at);

  -- Get top influencers
  SELECT jsonb_agg(
    jsonb_build_object(
      'name', i.full_name,
      'instagram_handle', i.instagram_handle,
      'profile_image_url', i.profile_image_url,
      'task_count', influencer_stats.task_count,
      'follower_count', i.follower_count
    ) ORDER BY influencer_stats.task_count DESC
  ) INTO top_influencers
  FROM (
    SELECT 
      ts.influencer_id,
      COUNT(*) as task_count
    FROM public.task_submissions ts
    JOIN public.tasks t ON ts.task_id = t.id
    WHERE t.business_id = target_business_id
      AND ts.status = 'approved'
    GROUP BY ts.influencer_id
    ORDER BY COUNT(*) DESC
    LIMIT 5
  ) influencer_stats
  JOIN public.influencers i ON i.user_id = influencer_stats.influencer_id;

  -- Get top tasks
  SELECT jsonb_agg(
    jsonb_build_object(
      'title', t.title,
      'platform', t.platform,
      'submission_count', task_stats.submission_count,
      'approval_rate', task_stats.approval_rate
    ) ORDER BY task_stats.submission_count DESC
  ) INTO top_tasks
  FROM (
    SELECT 
      t.id,
      COUNT(*) as submission_count,
      ROUND(
        (COUNT(CASE WHEN ts.status = 'approved' THEN 1 END)::numeric / COUNT(*)::numeric) * 100, 
        2
      ) as approval_rate
    FROM public.tasks t
    LEFT JOIN public.task_submissions ts ON t.id = ts.task_id
    WHERE t.business_id = target_business_id
    GROUP BY t.id
    HAVING COUNT(*) > 0
    ORDER BY COUNT(*) DESC
    LIMIT 5
  ) task_stats
  JOIN public.tasks t ON t.id = task_stats.id;

  -- Get recent content (proof URLs)
  SELECT jsonb_agg(
    jsonb_build_object(
      'proof_url', ts.proof_url,
      'task_title', t.title,
      'influencer_name', i.full_name,
      'instagram_handle', i.instagram_handle,
      'submitted_at', ts.submitted_at
    ) ORDER BY ts.submitted_at DESC
  ) INTO recent_content
  FROM public.task_submissions ts
  JOIN public.tasks t ON ts.task_id = t.id
  JOIN public.influencers i ON i.user_id = ts.influencer_id
  WHERE t.business_id = target_business_id
    AND ts.status = 'approved'
    AND ts.proof_url IS NOT NULL
  ORDER BY ts.submitted_at DESC
  LIMIT 10;

  -- Calculate growth metrics
  WITH current_month AS (
    SELECT 
      COALESCE(SUM(qsd.scan_count), 0) as qr_scans,
      COUNT(CASE WHEN ts.status = 'approved' THEN 1 END) as tasks_completed
    FROM public.qr_scans_daily qsd
    FULL OUTER JOIN public.tasks t ON t.business_id = qsd.business_id
    FULL OUTER JOIN public.task_submissions ts ON ts.task_id = t.id
    WHERE qsd.business_id = target_business_id
      AND qsd.scan_date >= current_month_start
      AND (ts.reviewed_at IS NULL OR ts.reviewed_at >= current_month_start)
  ),
  last_month AS (
    SELECT 
      COALESCE(SUM(qsd.scan_count), 0) as qr_scans,
      COUNT(CASE WHEN ts.status = 'approved' THEN 1 END) as tasks_completed
    FROM public.qr_scans_daily qsd
    FULL OUTER JOIN public.tasks t ON t.business_id = qsd.business_id
    FULL OUTER JOIN public.task_submissions ts ON ts.task_id = t.id
    WHERE qsd.business_id = target_business_id
      AND qsd.scan_date BETWEEN last_month_start AND last_month_end
      AND (ts.reviewed_at IS NULL OR ts.reviewed_at BETWEEN last_month_start AND last_month_end)
  )
  SELECT jsonb_build_object(
    'qr_scans', jsonb_build_object(
      'current', cm.qr_scans,
      'previous', lm.qr_scans,
      'growth', CASE 
        WHEN lm.qr_scans = 0 THEN 100
        ELSE ROUND(((cm.qr_scans - lm.qr_scans)::numeric / lm.qr_scans::numeric) * 100, 2)
      END
    ),
    'tasks_completed', jsonb_build_object(
      'current', cm.tasks_completed,
      'previous', lm.tasks_completed,
      'growth', CASE 
        WHEN lm.tasks_completed = 0 THEN 100
        ELSE ROUND(((cm.tasks_completed - lm.tasks_completed)::numeric / lm.tasks_completed::numeric) * 100, 2)
      END
    )
  ) INTO growth_metrics
  FROM current_month cm, last_month lm;

  -- Build final result
  result := jsonb_build_object(
    'qr_scans_30_days', COALESCE(qr_scans_30_days, '[]'::jsonb),
    'tasks_completed_30_days', COALESCE(tasks_completed_30_days, '[]'::jsonb),
    'top_influencers', COALESCE(top_influencers, '[]'::jsonb),
    'top_tasks', COALESCE(top_tasks, '[]'::jsonb),
    'recent_content', COALESCE(recent_content, '[]'::jsonb),
    'growth_metrics', COALESCE(growth_metrics, '{}'::jsonb)
  );

  RETURN result;
END;
$$;