
-- Create the admin user account manually
-- This will be done through Supabase Auth, but we need to prepare the admin_users table entry
-- The actual auth user creation will need to be done through Supabase Dashboard

-- First, let's ensure we have the admin_users table properly set up
-- Insert admin user record (we'll need to update the user_id after creating the auth user)
-- For now, we'll create a placeholder that can be updated once we have the actual user_id

INSERT INTO public.admin_users (user_id, role) 
VALUES ('00000000-0000-0000-0000-000000000000', 'developer')
ON CONFLICT (user_id) DO NOTHING;

-- We'll need to update this with the actual user_id after creating the auth user
-- through Supabase Dashboard with email: viralist.llc@gmail.com
