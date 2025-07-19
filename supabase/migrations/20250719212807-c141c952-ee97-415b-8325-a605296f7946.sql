-- Fix the get_business_analytics function - remove ORDER BY from the recent content query
CREATE OR REPLACE FUNCTION public.get_business_analytics(target_business_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
  current_month_qr_scans integer;
  last_month_qr_scans integer;
  current_month_tasks integer;
  last_month_tasks integer;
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
      'date', completion_date,
      'count', task_count
    ) ORDER BY completion_date
  ) INTO tasks_completed_30_days
  FROM (
    SELECT 
      DATE(ts.reviewed_at) as completion_date,
      COUNT(*) as task_count
    FROM public.task_submissions ts
    JOIN public.tasks t ON ts.task_id = t.id
    WHERE t.business_id = target_business_id
      AND ts.status = 'approved'
      AND ts.reviewed_at >= (CURRENT_DATE - interval '30 days')
    GROUP BY DATE(ts.reviewed_at)
  ) daily_tasks;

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
  WITH task_stats AS (
    SELECT 
      t.id,
      t.title,
      t.platform,
      COUNT(ts.id) as submission_count,
      CASE 
        WHEN COUNT(ts.id) = 0 THEN 0
        ELSE ROUND((COUNT(CASE WHEN ts.status = 'approved' THEN 1 END)::numeric / COUNT(ts.id)::numeric) * 100, 2)
      END as approval_rate
    FROM public.tasks t
    LEFT JOIN public.task_submissions ts ON t.id = ts.task_id
    WHERE t.business_id = target_business_id
    GROUP BY t.id, t.title, t.platform
    HAVING COUNT(ts.id) > 0
    ORDER BY COUNT(ts.id) DESC
    LIMIT 5
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'title', task_stats.title,
      'platform', task_stats.platform,
      'submission_count', task_stats.submission_count,
      'approval_rate', task_stats.approval_rate
    ) ORDER BY task_stats.submission_count DESC
  ) INTO top_tasks
  FROM task_stats;

  -- Get recent content (proof URLs) - fixed to use subquery
  WITH recent_content_data AS (
    SELECT 
      ts.proof_url,
      t.title as task_title,
      i.full_name as influencer_name,
      i.instagram_handle,
      ts.submitted_at
    FROM public.task_submissions ts
    JOIN public.tasks t ON ts.task_id = t.id
    JOIN public.influencers i ON i.user_id = ts.influencer_id
    WHERE t.business_id = target_business_id
      AND ts.status = 'approved'
      AND ts.proof_url IS NOT NULL
    ORDER BY ts.submitted_at DESC
    LIMIT 10
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'proof_url', recent_content_data.proof_url,
      'task_title', recent_content_data.task_title,
      'influencer_name', recent_content_data.influencer_name,
      'instagram_handle', recent_content_data.instagram_handle,
      'submitted_at', recent_content_data.submitted_at
    )
  ) INTO recent_content
  FROM recent_content_data;

  -- Calculate current month QR scans
  SELECT COALESCE(SUM(scan_count), 0)
  INTO current_month_qr_scans
  FROM public.qr_scans_daily
  WHERE business_id = target_business_id
    AND scan_date >= current_month_start;

  -- Calculate last month QR scans  
  SELECT COALESCE(SUM(scan_count), 0)
  INTO last_month_qr_scans
  FROM public.qr_scans_daily
  WHERE business_id = target_business_id
    AND scan_date BETWEEN last_month_start AND last_month_end;

  -- Calculate current month tasks
  SELECT COUNT(*)
  INTO current_month_tasks
  FROM public.task_submissions ts
  JOIN public.tasks t ON ts.task_id = t.id
  WHERE t.business_id = target_business_id
    AND ts.status = 'approved'
    AND ts.reviewed_at >= current_month_start;

  -- Calculate last month tasks
  SELECT COUNT(*)
  INTO last_month_tasks
  FROM public.task_submissions ts
  JOIN public.tasks t ON ts.task_id = t.id
  WHERE t.business_id = target_business_id
    AND ts.status = 'approved'
    AND ts.reviewed_at BETWEEN last_month_start AND last_month_end;

  -- Build growth metrics
  SELECT jsonb_build_object(
    'qr_scans', jsonb_build_object(
      'current', current_month_qr_scans,
      'previous', last_month_qr_scans,
      'growth', CASE 
        WHEN last_month_qr_scans = 0 THEN 100
        ELSE ROUND(((current_month_qr_scans - last_month_qr_scans)::numeric / last_month_qr_scans::numeric) * 100, 2)
      END
    ),
    'tasks_completed', jsonb_build_object(
      'current', current_month_tasks,
      'previous', last_month_tasks,
      'growth', CASE 
        WHEN last_month_tasks = 0 THEN 100
        ELSE ROUND(((current_month_tasks - last_month_tasks)::numeric / last_month_tasks::numeric) * 100, 2)
      END
    )
  ) INTO growth_metrics;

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
$function$