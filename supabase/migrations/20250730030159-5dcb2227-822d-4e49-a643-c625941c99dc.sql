-- Add rate limiting and cleanup to admin verification system

-- Create function with rate limiting (max 5 codes per hour)
CREATE OR REPLACE FUNCTION public.generate_admin_verification_code_with_rate_limit(admin_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    verification_code TEXT;
    code_length INTEGER := 6;
    characters TEXT := '0123456789';
    i INTEGER;
    recent_codes_count INTEGER;
BEGIN
    -- Check rate limiting: max 5 codes in last hour
    SELECT COUNT(*) INTO recent_codes_count
    FROM public.admin_verification_codes 
    WHERE email = admin_email 
    AND created_at > now() - interval '1 hour';
    
    IF recent_codes_count >= 5 THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Rate limit exceeded. Please wait before requesting another code.',
            'code', null
        );
    END IF;
    
    -- Generate random 6-digit verification code
    verification_code := '';
    FOR i IN 1..code_length LOOP
        verification_code := verification_code || substr(characters, floor(random() * length(characters) + 1)::integer, 1);
    END LOOP;
    
    -- Deactivate any existing codes for this email
    UPDATE public.admin_verification_codes 
    SET used = true 
    WHERE email = admin_email AND used = false;
    
    -- Insert new verification code (expires in 10 minutes)
    INSERT INTO public.admin_verification_codes (
        email, 
        verification_code, 
        expires_at
    ) VALUES (
        admin_email,
        verification_code,
        now() + interval '10 minutes'
    );
    
    RETURN jsonb_build_object(
        'success', true,
        'error', null,
        'code', verification_code
    );
END;
$$;

-- Create cleanup function for old codes
CREATE OR REPLACE FUNCTION public.cleanup_expired_admin_codes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- Delete codes older than 1 day (used or expired)
    DELETE FROM public.admin_verification_codes 
    WHERE created_at < now() - interval '1 day';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    RETURN deleted_count;
END;
$$;

-- Enhanced verify function with better error reporting
CREATE OR REPLACE FUNCTION public.verify_admin_code_enhanced(admin_email TEXT, submitted_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    code_record RECORD;
    is_valid BOOLEAN := false;
BEGIN
    -- Find the code record
    SELECT * INTO code_record
    FROM public.admin_verification_codes 
    WHERE email = admin_email 
    AND verification_code = submitted_code 
    AND used = false
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Check if code exists
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'valid', false,
            'error', 'Invalid verification code'
        );
    END IF;
    
    -- Check if code is expired
    IF code_record.expires_at < now() THEN
        RETURN jsonb_build_object(
            'valid', false,
            'error', 'Verification code has expired'
        );
    END IF;
    
    -- Mark code as used
    UPDATE public.admin_verification_codes 
    SET used = true 
    WHERE id = code_record.id;
    
    RETURN jsonb_build_object(
        'valid', true,
        'error', null
    );
END;
$$;