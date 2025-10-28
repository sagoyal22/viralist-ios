-- Add better debugging and normalization to verification function
CREATE OR REPLACE FUNCTION public.verify_admin_code_enhanced(admin_email text, submitted_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    code_record RECORD;
    normalized_submitted text;
    normalized_stored text;
BEGIN
    -- Normalize the submitted code (trim whitespace, uppercase)
    normalized_submitted := UPPER(TRIM(submitted_code));
    
    -- Find the code record
    SELECT * INTO code_record
    FROM public.admin_verification_codes 
    WHERE email = admin_email 
    AND used = false
    AND expires_at > now()
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Check if code exists
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'valid', false,
            'error', 'Invalid verification code or code expired'
        );
    END IF;
    
    -- Normalize stored code for comparison
    normalized_stored := UPPER(TRIM(code_record.verification_code));
    
    -- Check if codes match
    IF normalized_stored != normalized_submitted THEN
        RETURN jsonb_build_object(
            'valid', false,
            'error', 'Invalid verification code'
        );
    END IF;
    
    -- Mark code as used
    UPDATE public.admin_verification_codes 
    SET used = true, used_at = now()
    WHERE id = code_record.id;
    
    RETURN jsonb_build_object(
        'valid', true,
        'error', null
    );
END;
$$;