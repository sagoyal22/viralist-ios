-- Fix critical security issues

-- 1. Enable RLS on any tables that have it disabled
-- Check which tables need RLS enabled (this will identify the tables from the linter error)
DO $$ 
DECLARE
    table_name text;
BEGIN
    -- Enable RLS on any public tables that don't have it enabled
    FOR table_name IN 
        SELECT t.table_name 
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        LEFT JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE t.table_schema = 'public' 
        AND t.table_type = 'BASE TABLE'
        AND n.nspname = 'public'
        AND NOT c.relrowsecurity
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
        RAISE NOTICE 'Enabled RLS on table: %', table_name;
    END LOOP;
END $$;

-- 2. Fix function search path vulnerabilities by updating all functions
-- Update generate_viral_username function
CREATE OR REPLACE FUNCTION public.generate_viral_username()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
    new_username TEXT;
    counter INTEGER := 1;
    base_name TEXT;
BEGIN
    -- Generate base name from random words/patterns
    base_name := 'viral' || floor(random() * 9999 + 1000)::text;
    new_username := base_name;
    
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM public.influencers WHERE viral_username = new_username) LOOP
        new_username := base_name || '_' || counter;
        counter := counter + 1;
    END LOOP;
    
    RETURN new_username;
END;
$function$;

-- Update increment_qr_scan function
CREATE OR REPLACE FUNCTION public.increment_qr_scan(target_business_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.qr_scans_daily (business_id, scan_date, scan_count)
  VALUES (target_business_id, CURRENT_DATE, 1)
  ON CONFLICT (business_id, scan_date)
  DO UPDATE SET 
    scan_count = qr_scans_daily.scan_count + 1,
    updated_at = now();
END;
$function$;

-- Update update_business_analytics_monthly function
CREATE OR REPLACE FUNCTION public.update_business_analytics_monthly()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
    business_record RECORD;
    current_month TEXT;
    total_likes_count INTEGER;
    total_comments_count INTEGER;
    total_submissions_count INTEGER;
BEGIN
    current_month := to_char(CURRENT_DATE, 'YYYY-MM');
    
    -- Loop through all businesses
    FOR business_record IN SELECT id FROM public.businesses LOOP
        -- Calculate metrics for this business for current month
        SELECT 
            COALESCE(SUM(pm.like_count), 0),
            COALESCE(SUM(pm.comment_count), 0),
            COUNT(*)
        INTO 
            total_likes_count,
            total_comments_count, 
            total_submissions_count
        FROM public.post_monitoring pm
        JOIN public.task_submissions ts ON pm.submission_id = ts.id
        JOIN public.tasks t ON ts.task_id = t.id
        WHERE t.business_id = business_record.id
        AND DATE_TRUNC('month', pm.created_at) = DATE_TRUNC('month', CURRENT_DATE);
        
        -- Insert or update business analytics
        INSERT INTO public.business_analytics (
            business_id, 
            month_year, 
            total_likes, 
            total_comments, 
            total_submissions,
            avg_likes_per_post,
            avg_comments_per_post
        ) VALUES (
            business_record.id,
            current_month,
            total_likes_count,
            total_comments_count,
            total_submissions_count,
            CASE WHEN total_submissions_count > 0 THEN total_likes_count::NUMERIC / total_submissions_count ELSE 0 END,
            CASE WHEN total_comments_count > 0 THEN total_comments_count::NUMERIC / total_submissions_count ELSE 0 END
        )
        ON CONFLICT (business_id, month_year) 
        DO UPDATE SET
            total_likes = EXCLUDED.total_likes,
            total_comments = EXCLUDED.total_comments,
            total_submissions = EXCLUDED.total_submissions,
            avg_likes_per_post = EXCLUDED.avg_likes_per_post,
            avg_comments_per_post = EXCLUDED.avg_comments_per_post;
    END LOOP;
END;
$function$;

-- Update ensure_influencer_profile function
CREATE OR REPLACE FUNCTION public.ensure_influencer_profile(user_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public', 'auth'
AS $function$
DECLARE
    user_email text;
    user_metadata jsonb;
    influencer_record jsonb;
    viral_username_val text;
BEGIN
    -- Get user data from auth.users
    SELECT email, raw_user_meta_data INTO user_email, user_metadata
    FROM auth.users 
    WHERE id = user_id;
    
    -- If user doesn't exist in auth, return null
    IF user_email IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Check if influencer profile already exists
    SELECT to_jsonb(i.*) INTO influencer_record
    FROM public.influencers i
    WHERE i.user_id = user_id;
    
    -- If profile exists, return it
    IF influencer_record IS NOT NULL THEN
        RETURN influencer_record;
    END IF;
    
    -- Generate viral username
    SELECT public.generate_viral_username() INTO viral_username_val;
    
    -- Create default influencer profile
    INSERT INTO public.influencers (
        user_id,
        username,
        full_name,
        email,
        platform,
        terms_accepted,
        verification_status,
        is_verified,
        viral_username,
        follows_viralist
    ) VALUES (
        user_id,
        COALESCE(user_metadata->>'name', split_part(user_email, '@', 1)),
        COALESCE(user_metadata->>'name', 'User'),
        user_email,
        'instagram',
        true,
        'pending',
        false,
        viral_username_val,
        false
    ) RETURNING to_jsonb(public.influencers.*) INTO influencer_record;
    
    RETURN influencer_record;
END;
$function$;

-- Update get_user_email function
CREATE OR REPLACE FUNCTION public.get_user_email(user_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'auth'
AS $function$
DECLARE
    user_email text;
BEGIN
    SELECT email INTO user_email
    FROM auth.users 
    WHERE id = user_id;
    
    RETURN user_email;
END;
$function$;

-- Update admin_update_influencer_verification function
CREATE OR REPLACE FUNCTION public.admin_update_influencer_verification(target_user_id uuid, new_status text, is_verified_val boolean DEFAULT false, follows_viralist_val boolean DEFAULT false, reason_text text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  -- Check if the current user is an admin
  IF NOT EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  ) THEN
    RAISE EXCEPTION 'Access denied: Admin privileges required';
  END IF;

  -- Update the influencer record
  UPDATE public.influencers 
  SET 
    verification_status = new_status::verification_status,
    is_verified = is_verified_val,
    follows_viralist = follows_viralist_val,
    pending_reason = reason_text
  WHERE user_id = target_user_id;

  RETURN FOUND;
END;
$function$;

-- Update handle_new_influencer_admin_queue function
CREATE OR REPLACE FUNCTION public.handle_new_influencer_admin_queue()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  -- Insert into admin verification queue when a new influencer is created
  INSERT INTO public.admin_verification_queue (
    user_id, 
    instagram_handle, 
    follower_count, 
    status
  ) VALUES (
    NEW.user_id, 
    NEW.instagram_handle, 
    NEW.follower_count, 
    'pending'
  )
  ON CONFLICT (user_id) DO UPDATE SET
    instagram_handle = EXCLUDED.instagram_handle,
    follower_count = EXCLUDED.follower_count,
    status = 'pending';
  
  RETURN NEW;
END;
$function$;

-- Update get_business_analytics function
CREATE OR REPLACE FUNCTION public.get_business_analytics(target_business_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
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
$function$;

-- Update queue_admin_notification function
CREATE OR REPLACE FUNCTION public.queue_admin_notification(p_notification_type text, p_target_id uuid, p_target_type text, p_admin_user_id uuid, p_action text, p_details jsonb DEFAULT '{}'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
  notification_id uuid;
BEGIN
  INSERT INTO public.admin_notifications (
    notification_type,
    target_id,
    target_type,
    admin_user_id,
    action,
    details
  ) VALUES (
    p_notification_type,
    p_target_id,
    p_target_type,
    p_admin_user_id,
    p_action,
    p_details
  ) RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$function$;

-- Create a security definer function to check admin status (replaces hardcoded email checks)
CREATE OR REPLACE FUNCTION public.is_user_admin(user_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = user_id 
    AND role IN ('developer', 'moderator')
  );
END;
$function$;