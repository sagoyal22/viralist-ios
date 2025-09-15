-- Fix target_url to point to QR landing page instead of business preview
UPDATE public.qr_codes 
SET target_url = 'https://viralist.live/qr/' || business_id::text
WHERE target_url LIKE '%/business/%/preview';

-- Update the function to create QR codes with correct target_url
CREATE OR REPLACE FUNCTION public.create_business_qr_code(p_business_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    existing_token text;
    new_token text;
BEGIN
    -- Return existing token if present
    SELECT qc.token INTO existing_token
    FROM public.qr_codes qc
    WHERE qc.business_id = p_business_id
    ORDER BY qc.created_at ASC
    LIMIT 1;

    IF existing_token IS NOT NULL THEN
        RETURN existing_token;
    END IF;

    -- Generate and persist new token
    new_token := public.generate_qr_token();

    INSERT INTO public.qr_codes (business_id, token, target_url)
    VALUES (
        p_business_id,
        new_token,
        'https://viralist.live/qr/' || p_business_id::text
    );

    RETURN new_token;
END;
$$;