-- Check and fix any remaining policies that access auth.users
-- Let's also check if there are any other functions or policies causing issues

-- First, let's check what's happening with admin_users policies
SELECT tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
AND qual LIKE '%auth.users%';

-- Drop any remaining problematic policies
DROP POLICY IF EXISTS "Admin email can manage admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Admin email can view admin users" ON public.admin_users;

-- Create simpler admin policies that don't access auth.users
CREATE POLICY "Super admin can manage admin users" 
ON public.admin_users 
FOR ALL 
USING (auth.uid() = '70367319-0dda-41c3-9554-226f877c23d5'::uuid);

-- Fix any remaining policies that might be accessing auth.users
-- Let's check what other policies might be problematic and update them

-- For user_warnings table
DROP POLICY IF EXISTS "Only admins can manage user warnings" ON public.user_warnings;
CREATE POLICY "Admins can manage user warnings" 
ON public.user_warnings 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- For admin_audit_log table
DROP POLICY IF EXISTS "Only admins can manage audit logs" ON public.admin_audit_log;
CREATE POLICY "Admins can manage audit logs" 
ON public.admin_audit_log 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- For admin_notifications table
DROP POLICY IF EXISTS "Only admins can view admin notifications" ON public.admin_notifications;
CREATE POLICY "Admins can view admin notifications" 
ON public.admin_notifications 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- For verification_queue table
DROP POLICY IF EXISTS "Only admins can manage verification queue" ON public.verification_queue;
CREATE POLICY "Admins can manage verification queue" 
ON public.verification_queue 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- For admin_verification_queue table
DROP POLICY IF EXISTS "Admins can view verification queue" ON public.admin_verification_queue;
CREATE POLICY "Admins can view verification queue" 
ON public.admin_verification_queue 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- Let's also check if there are any triggers still causing issues
-- Drop any functions that might still be accessing auth.users
DROP FUNCTION IF EXISTS public.get_user_email(uuid) CASCADE;

-- Create a new version that doesn't access auth.users
CREATE OR REPLACE FUNCTION public.get_user_email_safe(user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
    user_email text;
BEGIN
    -- Try to get email from influencers table first
    SELECT email INTO user_email
    FROM public.influencers 
    WHERE influencers.user_id = user_id;
    
    -- If not found, try user_accounts
    IF user_email IS NULL THEN
        SELECT email INTO user_email
        FROM public.user_accounts 
        WHERE user_accounts.user_id = user_id;
    END IF;
    
    -- Return a default if still not found
    RETURN COALESCE(user_email, 'unknown@example.com');
END;
$$;