-- Create function to trigger instant email sending
CREATE OR REPLACE FUNCTION public.trigger_instant_admin_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Call the edge function asynchronously to send email
  PERFORM
    net.http_post(
      url := 'https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/send-instant-admin-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1Z3VkeHBtbXlxanlhcnhodGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyMzY1MzgsImV4cCI6MjA2NjgxMjUzOH0.kWp2LjCg21SmB6qdtA4WM6rm6H047hEhgxJLnmQIeu8"}'::jsonb,
      body := json_build_object('notification_id', NEW.id)::jsonb
    );
  
  RETURN NEW;
END;
$$;

-- Create trigger to fire immediately when a new notification is inserted
CREATE TRIGGER on_admin_notification_insert
  AFTER INSERT ON public.admin_notifications
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_instant_admin_email();