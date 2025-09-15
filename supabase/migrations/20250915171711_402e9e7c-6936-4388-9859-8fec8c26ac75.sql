-- Fix the ambiguous column reference in create_business_qr_code function
CREATE OR REPLACE FUNCTION create_business_qr_code(p_business_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    existing_token text;
    new_token text;
BEGIN
    -- Check if business already has a QR code
    SELECT qc.token INTO existing_token
    FROM qr_codes qc
    WHERE qc.business_id = p_business_id
    LIMIT 1;
    
    -- If exists, return existing token
    IF existing_token IS NOT NULL THEN
        RETURN existing_token;
    END IF;
    
    -- Generate new token
    new_token := generate_qr_token();
    
    -- Create new QR code record
    INSERT INTO qr_codes (business_id, token, target_url)
    VALUES (
        p_business_id, 
        new_token, 
        'https://viralist.live/qr/' || p_business_id::text
    );
    
    RETURN new_token;
END;
$$;