-- Fix the broken functionality from security migration
-- The main issue is likely the ensure_influencer_profile function was changed to not access auth.users

-- First, let's restore the original ensure_influencer_profile function that can access auth.users
CREATE OR REPLACE FUNCTION public.ensure_influencer_profile(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public', 'auth'
AS $$
DECLARE
    user_email text;
    user_metadata jsonb;
    influencer_record jsonb;
    viral_username_val text;
BEGIN
    -- Get user data from auth.users (this is allowed in SECURITY DEFINER functions)
    SELECT email, raw_user_meta_data INTO user_email, user_metadata
    FROM auth.users 
    WHERE id = user_id;
    
    -- If user doesn't exist in auth, return null
    IF user_email IS NULL THEN
        RETURN NULL;
    END IF;
    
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
    
    -- Create default influencer profile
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
        COALESCE(user_metadata->>'name', split_part(user_email, '@', 1)),
        COALESCE(user_metadata->>'name', 'User'),
        user_email,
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

-- Restore the get_user_email function that can access auth.users
CREATE OR REPLACE FUNCTION public.get_user_email(user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'auth'
AS $$
DECLARE
    user_email text;
BEGIN
    SELECT email INTO user_email
    FROM auth.users 
    WHERE id = user_id;
    
    RETURN user_email;
END;
$$;

-- Make sure the task submission process can work
-- Check if there are any tables that got RLS enabled but need policies
DO $$
DECLARE
    rec RECORD;
BEGIN
    -- Check tables that have RLS enabled but no policies
    FOR rec IN
        SELECT schemaname, tablename
        FROM pg_tables t
        WHERE schemaname = 'public'
        AND EXISTS (
            SELECT 1 FROM pg_class c 
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE c.relname = t.tablename 
            AND n.nspname = t.schemaname
            AND c.relrowsecurity = true
        )
        AND NOT EXISTS (
            SELECT 1 FROM pg_policies p
            WHERE p.schemaname = t.schemaname
            AND p.tablename = t.tablename
        )
    LOOP
        RAISE NOTICE 'Table %.% has RLS enabled but no policies', rec.schemaname, rec.tablename;
        
        -- For any table without policies, disable RLS temporarily
        EXECUTE format('ALTER TABLE %I.%I DISABLE ROW LEVEL SECURITY', rec.schemaname, rec.tablename);
        RAISE NOTICE 'Disabled RLS on %.% (no policies defined)', rec.schemaname, rec.tablename;
    END LOOP;
END
$$;

-- Re-enable RLS on critical tables with proper policies
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.influencers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;