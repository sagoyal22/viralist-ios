-- Fix RLS policies that may be accessing the users table
-- Drop and recreate the problematic policies on task_submissions

-- Drop existing policies that might be accessing auth.users
DROP POLICY IF EXISTS "Admin email can view all task submissions" ON public.task_submissions;
DROP POLICY IF EXISTS "Admin email can update task submissions" ON public.task_submissions;

-- Create new admin policies that use admin_users table instead
CREATE POLICY "Admins can view all task submissions" 
ON public.task_submissions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

CREATE POLICY "Admins can update task submissions" 
ON public.task_submissions 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE admin_users.user_id = auth.uid() 
    AND admin_users.role IN ('developer', 'moderator')
  )
);

-- Also ensure there are no problematic functions accessing auth.users
-- Let's check and fix the ensure_influencer_profile function
DROP FUNCTION IF EXISTS public.ensure_influencer_profile(uuid) CASCADE;

CREATE OR REPLACE FUNCTION public.ensure_influencer_profile(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
    influencer_record jsonb;
    viral_username_val text;
BEGIN
    -- Check if influencer profile already exists
    SELECT to_jsonb(i.*) INTO influencer_record
    FROM public.influencers i
    WHERE i.user_id = user_id;
    
    -- If profile exists, return it
    IF influencer_record IS NOT NULL THEN
        RETURN influencer_record;
    END IF;
    
    -- Generate viral username
    SELECT public.generate_viral_username() INTO viral_username_val;
    
    -- Create default influencer profile with minimal data
    INSERT INTO public.influencers (
        user_id,
        username,
        full_name,
        email,
        platform,
        terms_accepted,
        verification_status,
        is_verified,
        viral_username,
        follows_viralist
    ) VALUES (
        user_id,
        'user_' || substring(user_id::text from 1 for 8),
        'User',
        'user@example.com',
        'instagram',
        true,
        'pending',
        false,
        viral_username_val,
        false
    ) RETURNING to_jsonb(public.influencers.*) INTO influencer_record;
    
    RETURN influencer_record;
END;
$$;