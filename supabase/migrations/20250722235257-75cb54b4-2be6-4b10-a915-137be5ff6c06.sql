-- Enable pg_cron extension for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the email notification function to run every 5 minutes
SELECT cron.schedule(
  'send-admin-notifications',
  '*/5 * * * *', -- every 5 minutes
  $$
  SELECT
    net.http_post(
        url:='https://uugudxpmmyqjyarxhtds.supabase.co/functions/v1/send-admin-notifications',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1Z3VkeHBtbXlxanlhcnhodGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyMzY1MzgsImV4cCI6MjA2NjgxMjUzOH0.kWp2LjCg21SmB6qdtA4WM6rm6H047hEhgxJLnmQIeu8"}'::jsonb,
        body:='{}'::jsonb
    ) as request_id;
  $$
);