-- Create secure database triggers for email notifications

-- Function to send influencer signup notification
CREATE OR REPLACE FUNCTION public.notify_influencer_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Call the edge function to send notification email
  PERFORM
    net.http_post(
      url := 'https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/send-influencer-signup-notification',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1Z3VkeHBtbXlxanlhcnhodGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyMzY1MzgsImV4cCI6MjA2NjgxMjUzOH0.kWp2LjCg21SmB6qdtA4WM6rm6H047hEhgxJLnmQIeu8"}'::jsonb,
      body := json_build_object(
        'influencer_data', json_build_object(
          'full_name', NEW.full_name,
          'email', NEW.email,
          'instagram_handle', NEW.instagram_handle,
          'follower_count', NEW.follower_count,
          'platform', NEW.platform,
          'created_at', NEW.created_at
        )
      )::jsonb
    );
  
  RETURN NEW;
END;
$$;

-- Function to send task submission notification
CREATE OR REPLACE FUNCTION public.notify_task_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  task_info RECORD;
  influencer_info RECORD;
  business_info RECORD;
BEGIN
  -- Get task details
  SELECT title, description, reward, business_id 
  INTO task_info
  FROM tasks 
  WHERE id = NEW.task_id;
  
  -- Get influencer details
  SELECT full_name, email, instagram_handle, follower_count
  INTO influencer_info
  FROM influencers
  WHERE user_id = NEW.influencer_id;
  
  -- Get business details
  SELECT business_name
  INTO business_info
  FROM businesses
  WHERE id = task_info.business_id;
  
  -- Call the edge function to send notification email
  PERFORM
    net.http_post(
      url := 'https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/send-task-submission-notification',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1Z3VkeHBtbXlxanlhcnhodGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyMzY1MzgsImV4cCI6MjA2NjgxMjUzOH0.kWp2LjCg21SmB6qdtA4WM6rm6H047hEhgxJLnmQIeu8"}'::jsonb,
      body := json_build_object(
        'submission_data', json_build_object(
          'submission_id', NEW.id,
          'task_title', task_info.title,
          'task_description', task_info.description,
          'reward', task_info.reward,
          'proof_url', NEW.proof_url,
          'status', NEW.status,
          'submitted_at', NEW.submitted_at,
          'influencer_name', influencer_info.full_name,
          'influencer_email', influencer_info.email,
          'instagram_handle', influencer_info.instagram_handle,
          'follower_count', influencer_info.follower_count,
          'business_name', business_info.business_name
        )
      )::jsonb
    );
  
  RETURN NEW;
END;
$$;

-- Create trigger for influencer signups
DROP TRIGGER IF EXISTS on_influencer_signup ON public.influencers;
CREATE TRIGGER on_influencer_signup
  AFTER INSERT ON public.influencers
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_influencer_signup();

-- Create trigger for task submissions
DROP TRIGGER IF EXISTS on_task_submission ON public.task_submissions;
CREATE TRIGGER on_task_submission
  AFTER INSERT ON public.task_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_task_submission();

-- Enable the required extensions for HTTP calls
CREATE EXTENSION IF NOT EXISTS pg_net;