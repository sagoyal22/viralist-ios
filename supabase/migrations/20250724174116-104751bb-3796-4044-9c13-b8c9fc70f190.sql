-- Check and fix any triggers that might be causing auth.users access issues
-- First, let's disable the triggers that might be problematic
DROP TRIGGER IF EXISTS notify_task_submission_trigger ON public.task_submissions;
DROP TRIGGER IF EXISTS notify_task_submission_update_trigger ON public.task_submissions;

-- Also check if there are any other triggers causing issues
-- Let's temporarily disable the notification functions to isolate the issue
DROP FUNCTION IF EXISTS public.notify_task_submission();
DROP FUNCTION IF EXISTS public.notify_task_submission_update();

-- Create a simple trigger that doesn't access restricted tables
CREATE OR REPLACE FUNCTION public.simple_task_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Just log the event, don't try to access auth.users or send emails
  RAISE NOTICE 'Task submission created: %', NEW.id;
  RETURN NEW;
END;
$$;

-- Create a simple trigger for new submissions
CREATE TRIGGER simple_task_submission_trigger
  AFTER INSERT ON public.task_submissions
  FOR EACH ROW EXECUTE FUNCTION public.simple_task_notification();