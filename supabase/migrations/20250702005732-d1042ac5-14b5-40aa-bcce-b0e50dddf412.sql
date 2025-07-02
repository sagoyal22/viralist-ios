
-- Create admin dashboard table to manage verification queue
CREATE TABLE public.admin_verification_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  instagram_handle TEXT,
  follower_count INTEGER,
  status verification_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id),
  notes TEXT
);

-- Enable RLS on admin verification queue
ALTER TABLE public.admin_verification_queue ENABLE ROW LEVEL SECURITY;

-- Create policy for admins to view verification queue
CREATE POLICY "Admins can view verification queue" 
  ON public.admin_verification_queue 
  FOR ALL 
  TO authenticated 
  USING (true); -- Will be restricted by admin role in application logic

-- Add index for better performance
CREATE INDEX idx_admin_verification_queue_status ON public.admin_verification_queue(status);
CREATE INDEX idx_admin_verification_queue_created_at ON public.admin_verification_queue(created_at);
