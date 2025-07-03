
-- First, let's ensure we have the admin_role enum
DO $$ BEGIN
    CREATE TYPE admin_role AS ENUM ('viewer', 'moderator', 'developer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create admin_users table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role admin_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Create admin_verification_queue table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.admin_verification_queue (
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
ALTER TABLE public.admin_verification_queue ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
DROP POLICY IF EXISTS "Admins can view verification queue" ON public.admin_verification_queue;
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

-- Insert a test admin user (replace with actual user ID when needed)
-- You can update this with your actual user ID later
INSERT INTO public.admin_users (user_id, role) 
VALUES ('15ecd709-36ba-45c4-8490-b8e0d1efd63b', 'developer')
ON CONFLICT (user_id) DO UPDATE SET role = 'developer';

-- Create trigger to automatically add influencers to verification queue
CREATE OR REPLACE FUNCTION public.handle_new_influencer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.admin_verification_queue (
    user_id, 
    instagram_handle, 
    follower_count, 
    status
  ) VALUES (
    NEW.user_id, 
    NEW.instagram_handle, 
    NEW.follower_count, 
    'pending'
  );
  RETURN NEW;
END;
$$;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS on_influencer_created ON public.influencers;
CREATE TRIGGER on_influencer_created
  AFTER INSERT ON public.influencers
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_influencer();
