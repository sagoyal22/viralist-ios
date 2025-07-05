
-- Insert the admin user into admin_users table
-- This query safely adds the user if they don't already exist
INSERT INTO public.admin_users (user_id, role)
SELECT id, 'developer'::admin_role
FROM auth.users
WHERE email = 'viralist.llc@gmail.com'
  AND NOT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.users.id
  );
