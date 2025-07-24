-- Drop triggers first, then functions to avoid dependency issues
DROP TRIGGER IF EXISTS on_task_submission ON public.task_submissions;
DROP TRIGGER IF EXISTS on_task_submission_update ON public.task_submissions;
DROP TRIGGER IF EXISTS notify_task_submission_trigger ON public.task_submissions;
DROP TRIGGER IF EXISTS notify_task_submission_update_trigger ON public.task_submissions;

-- Now drop the functions
DROP FUNCTION IF EXISTS public.notify_task_submission() CASCADE;
DROP FUNCTION IF EXISTS public.notify_task_submission_update() CASCADE;

-- Create a simple function that doesn't access restricted tables
CREATE OR REPLACE FUNCTION public.simple_task_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Just log the event, don't access any auth tables
  RAISE NOTICE 'Task submission event: %', NEW.id;
  RETURN NEW;
END;
$$;