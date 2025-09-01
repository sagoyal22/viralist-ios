-- Create email_events table for logging approval emails
CREATE TABLE public.email_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  influencer_id UUID NOT NULL,
  task_id UUID,
  payload JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued',
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  sent_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS for email_events
ALTER TABLE public.email_events ENABLE ROW LEVEL SECURITY;

-- Only admins can view email events
CREATE POLICY "Admins can view email events"
ON public.email_events
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- Create index for performance
CREATE INDEX idx_email_events_lookup ON public.email_events (event_type, influencer_id, task_id, created_at);
CREATE INDEX idx_email_events_status ON public.email_events (status, created_at);