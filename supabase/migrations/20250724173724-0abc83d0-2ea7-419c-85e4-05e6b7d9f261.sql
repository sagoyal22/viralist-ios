-- Completely fix the infinite recursion in admin_users table
-- Drop all existing policies on admin_users
DROP POLICY IF EXISTS "Admins can view admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Developers can manage admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Only admins can view admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Only developers can manage admin users" ON public.admin_users;

-- Drop the problematic function
DROP FUNCTION IF EXISTS public.is_current_user_admin();

-- Create a simple, non-recursive approach using hardcoded admin email
-- This matches the approach used in the AdminDashboard component
CREATE POLICY "Admin email can view admin users" 
ON public.admin_users 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.email = 'viralist.llc@gmail.com'
  )
);

CREATE POLICY "Admin email can manage admin users" 
ON public.admin_users 
FOR ALL 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.email = 'viralist.llc@gmail.com'
  )
);