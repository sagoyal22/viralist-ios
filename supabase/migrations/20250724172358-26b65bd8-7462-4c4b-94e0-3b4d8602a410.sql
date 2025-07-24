-- Fix remaining function search path issues

-- Update notify_task_submission_update function
CREATE OR REPLACE FUNCTION public.notify_task_submission_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
  task_title text;
  influencer_name text;
  admin_user_id uuid;
BEGIN
  -- Add logging
  RAISE NOTICE 'Task submission trigger fired for submission %, old status: %, new status: %', NEW.id, OLD.status, NEW.status;
  
  -- Only trigger if status actually changed and is approved/rejected
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.status IN ('approved', 'rejected') THEN
    -- Get admin user ID - use reviewed_by if available, otherwise use a default admin
    admin_user_id := NEW.reviewed_by;
    IF admin_user_id IS NULL THEN
      -- Get the first admin user as fallback
      SELECT user_id INTO admin_user_id
      FROM public.admin_users 
      WHERE role IN ('developer', 'moderator')
      LIMIT 1;
    END IF;
    
    -- Get task title
    SELECT t.title INTO task_title
    FROM public.tasks t
    WHERE t.id = NEW.task_id;
    
    -- Get influencer name
    SELECT i.full_name INTO influencer_name
    FROM public.influencers i
    WHERE i.user_id = NEW.influencer_id;
    
    -- Insert notification
    INSERT INTO public.admin_notifications (
      notification_type,
      target_id,
      target_type,
      admin_user_id,
      action,
      details
    ) VALUES (
      'task_submission',
      NEW.id,
      'task_submission',
      COALESCE(admin_user_id, '70367319-0dda-41c3-9554-226f877c23d5'), -- fallback to current admin
      NEW.status::text,
      jsonb_build_object(
        'task_title', task_title,
        'influencer_name', influencer_name,
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );
    
    RAISE NOTICE 'Notification created for task submission %', NEW.id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update notify_influencer_verification_update function
CREATE OR REPLACE FUNCTION public.notify_influencer_verification_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Add logging
  RAISE NOTICE 'Influencer verification trigger fired for user %, old status: %, new status: %', NEW.user_id, OLD.verification_status, NEW.verification_status;
  
  -- Only trigger if verification_status actually changed
  IF OLD.verification_status IS DISTINCT FROM NEW.verification_status THEN
    -- Get admin user ID - use auth.uid() if available, otherwise use a default admin
    admin_user_id := auth.uid();
    IF admin_user_id IS NULL THEN
      -- Get the first admin user as fallback
      SELECT user_id INTO admin_user_id
      FROM public.admin_users 
      WHERE role IN ('developer', 'moderator')
      LIMIT 1;
    END IF;
    
    -- Insert notification
    INSERT INTO public.admin_notifications (
      notification_type,
      target_id,
      target_type,
      admin_user_id,
      action,
      details
    ) VALUES (
      'influencer_verification',
      NEW.user_id,
      'influencer',
      COALESCE(admin_user_id, '70367319-0dda-41c3-9554-226f877c23d5'), -- fallback to current admin
      NEW.verification_status::text,
      jsonb_build_object(
        'influencer_name', NEW.full_name,
        'instagram_handle', NEW.instagram_handle,
        'old_status', OLD.verification_status,
        'new_status', NEW.verification_status
      )
    );
    
    RAISE NOTICE 'Notification created for influencer verification %', NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update trigger_instant_admin_email function
CREATE OR REPLACE FUNCTION public.trigger_instant_admin_email()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  -- Skip the HTTP call since net extension is not available
  -- Just log that a notification was created
  RAISE NOTICE 'Admin notification created: %', NEW.id;
  
  RETURN NEW;
END;
$function$;