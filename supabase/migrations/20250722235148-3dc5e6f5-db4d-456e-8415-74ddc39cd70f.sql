-- Create table to track admin notifications
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  notification_type text NOT NULL,
  target_id uuid NOT NULL,
  target_type text NOT NULL,
  admin_user_id uuid NOT NULL,
  action text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  email_sent boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on admin_notifications
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- Only admins can view notifications
CREATE POLICY "Only admins can view admin notifications" 
ON public.admin_notifications 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);

-- Function to queue admin notification
CREATE OR REPLACE FUNCTION public.queue_admin_notification(
  p_notification_type text,
  p_target_id uuid,
  p_target_type text,
  p_admin_user_id uuid,
  p_action text,
  p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- Trigger function for influencer verification updates
CREATE OR REPLACE FUNCTION public.notify_influencer_verification_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only trigger if verification_status actually changed
  IF OLD.verification_status IS DISTINCT FROM NEW.verification_status THEN
    PERFORM public.queue_admin_notification(
      'influencer_verification',
      NEW.user_id,
      'influencer',
      auth.uid(),
      NEW.verification_status::text,
      jsonb_build_object(
        'influencer_name', NEW.full_name,
        'instagram_handle', NEW.instagram_handle,
        'old_status', OLD.verification_status,
        'new_status', NEW.verification_status
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger function for task submission updates
CREATE OR REPLACE FUNCTION public.notify_task_submission_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  task_title text;
  influencer_name text;
BEGIN
  -- Only trigger if status actually changed and is approved/rejected
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.status IN ('approved', 'rejected') THEN
    -- Get task title
    SELECT t.title INTO task_title
    FROM public.tasks t
    WHERE t.id = NEW.task_id;
    
    -- Get influencer name
    SELECT i.full_name INTO influencer_name
    FROM public.influencers i
    WHERE i.user_id = NEW.influencer_id;
    
    PERFORM public.queue_admin_notification(
      'task_submission',
      NEW.id,
      'task_submission',
      auth.uid(),
      NEW.status::text,
      jsonb_build_object(
        'task_title', task_title,
        'influencer_name', influencer_name,
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create triggers
DROP TRIGGER IF EXISTS on_influencer_verification_update ON public.influencers;
CREATE TRIGGER on_influencer_verification_update
  AFTER UPDATE ON public.influencers
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_influencer_verification_update();

DROP TRIGGER IF EXISTS on_task_submission_update ON public.task_submissions;
CREATE TRIGGER on_task_submission_update
  AFTER UPDATE ON public.task_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_task_submission_update();