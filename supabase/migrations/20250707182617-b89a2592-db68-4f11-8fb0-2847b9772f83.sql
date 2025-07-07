
-- Create a secure function to get user email from auth.users and auto-create influencer profile
CREATE OR REPLACE FUNCTION public.ensure_influencer_profile(user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    user_email text;
    user_metadata jsonb;
    influencer_record jsonb;
    viral_username_val text;
BEGIN
    -- Get user data from auth.users
    SELECT email, raw_user_meta_data INTO user_email, user_metadata
    FROM auth.users 
    WHERE id = user_id;
    
    -- If user doesn't exist in auth, return null
    IF user_email IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Check if influencer profile already exists
    SELECT to_jsonb(i.*) INTO influencer_record
    FROM influencers i
    WHERE i.user_id = user_id;
    
    -- If profile exists, return it
    IF influencer_record IS NOT NULL THEN
        RETURN influencer_record;
    END IF;
    
    -- Generate viral username
    SELECT generate_viral_username() INTO viral_username_val;
    
    -- Create default influencer profile
    INSERT INTO influencers (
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
    ) RETURNING to_jsonb(influencers.*) INTO influencer_record;
    
    RETURN influencer_record;
END;
$$;

-- Create a function to get user email from auth.users (for fallback display)
CREATE OR REPLACE FUNCTION public.get_user_email(user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth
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
