
-- Create admin_users table for role-based access
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role admin_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create admin_audit_log table for tracking admin actions
CREATE TABLE public.admin_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create admin_verification_queue table for managing verifications
CREATE TABLE public.admin_verification_queue (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  instagram_handle TEXT,
  follower_count INTEGER,
  status verification_status DEFAULT 'pending',
  notes TEXT,
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on admin tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_verification_queue ENABLE ROW LEVEL SECURITY;

-- Create admin_role enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE admin_role AS ENUM ('viewer', 'moderator', 'developer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create policies for admin access
CREATE POLICY "Admins can view verification queue" 
  ON public.admin_verification_queue 
  FOR ALL 
  USING (true);

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.admin_users 
    WHERE admin_users.user_id = is_admin.user_id
  );
$$;

-- Create function to get admin role
CREATE OR REPLACE FUNCTION public.get_admin_role(user_id UUID)
RETURNS admin_role
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT role 
  FROM public.admin_users 
  WHERE admin_users.user_id = get_admin_role.user_id
  LIMIT 1;
$$;
