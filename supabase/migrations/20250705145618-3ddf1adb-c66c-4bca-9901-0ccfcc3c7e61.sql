
-- Insert the admin user into admin_users table
-- Note: This assumes the user account viralist.llc@gmail.com already exists in auth.users
-- If not, you'll need to create it first through Supabase Auth

-- Check if admin user exists and insert if needed
INSERT INTO public.admin_users (user_id, role)
SELECT id, 'developer'::admin_role
FROM auth.users 
WHERE email = 'viralist.llc@gmail.com'
AND NOT EXISTS (
  SELECT 1 FROM public.admin_users 
  WHERE user_id = auth.users.id
);

-- Create RLS policies for admin access
CREATE POLICY "Only admins can view admin users" 
  ON public.admin_users 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role IN ('developer', 'moderator')
    )
  );

CREATE POLICY "Only developers can manage admin users" 
  ON public.admin_users 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid()
      AND au.role = 'developer'
    )
  );
