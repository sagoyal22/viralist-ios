
-- Fix RLS policies for admin access
-- First, let's ensure the current user is properly set as an admin
INSERT INTO public.admin_users (user_id, role) 
VALUES ('70367319-0dda-41c3-9554-226f877c23d5', 'developer')
ON CONFLICT (user_id) DO UPDATE SET role = 'developer';

-- Also add the other user as admin for testing
INSERT INTO public.admin_users (user_id, role) 
VALUES ('bf9b0c1b-7fd8-465e-abf4-d86e848b3f83', 'developer')
ON CONFLICT (user_id) DO UPDATE SET role = 'developer';

-- Update the admin verification queue policy to be more permissive for admins
DROP POLICY IF EXISTS "Admins can view verification queue" ON public.admin_verification_queue;
CREATE POLICY "Admins can view verification queue" 
  ON public.admin_verification_queue 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 
      FROM public.admin_users 
      WHERE admin_users.user_id = auth.uid() 
      AND admin_users.role IN ('developer', 'moderator')
    )
  );

-- Add policy for influencers table to allow admins to view all influencer data
DROP POLICY IF EXISTS "Admins can view all influencers" ON public.influencers;
CREATE POLICY "Admins can view all influencers" 
  ON public.influencers 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 
      FROM public.admin_users 
      WHERE admin_users.user_id = auth.uid() 
      AND admin_users.role IN ('developer', 'moderator')
    )
  );

-- Add policy for businesses table to allow admins to view all business data
DROP POLICY IF EXISTS "Admins can view all businesses" ON public.businesses;
CREATE POLICY "Admins can view all businesses" 
  ON public.businesses 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 
      FROM public.admin_users 
      WHERE admin_users.user_id = auth.uid() 
      AND admin_users.role IN ('developer', 'moderator')
    )
  );
