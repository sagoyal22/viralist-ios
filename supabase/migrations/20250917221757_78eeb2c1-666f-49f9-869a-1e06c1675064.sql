-- Drop and recreate ensure_influencer_profile function with fixed parameter name
DROP FUNCTION IF EXISTS public.ensure_influencer_profile(uuid);

CREATE OR REPLACE FUNCTION public.ensure_influencer_profile(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $function$
DECLARE
    v_user_email text;
    v_user_metadata jsonb;
    influencer_record jsonb;
    viral_username_val text;
BEGIN
    -- Get user data from auth.users (this is allowed in SECURITY DEFINER functions)
    SELECT email, raw_user_meta_data INTO v_user_email, v_user_metadata
    FROM auth.users 
    WHERE id = p_user_id;
    
    -- If user doesn't exist in auth, return null
    IF v_user_email IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Check if influencer profile already exists
    SELECT to_jsonb(i.*) INTO influencer_record
    FROM public.influencers i
    WHERE i.user_id = p_user_id;
    
    -- If profile exists, return it
    IF influencer_record IS NOT NULL THEN
        RETURN influencer_record;
    END IF;
    
    -- Generate viral username
    SELECT public.generate_viral_username() INTO viral_username_val;
    
    -- Create default influencer profile (use parameter p_user_id explicitly)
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
        p_user_id,
        COALESCE(v_user_metadata->>'name', split_part(v_user_email, '@', 1)),
        COALESCE(v_user_metadata->>'name', 'User'),
        v_user_email,
        'instagram',
        true,
        'pending',
        false,
        viral_username_val,
        false
    ) RETURNING to_jsonb(public.influencers.*) INTO influencer_record;
    
    RETURN influencer_record;
END;
$function$;