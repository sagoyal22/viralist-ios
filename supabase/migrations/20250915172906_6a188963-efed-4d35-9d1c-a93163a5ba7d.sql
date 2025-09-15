-- Ensure unique dedupe index and token uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS idx_qr_scan_events_unique_window
ON public.qr_scan_events (qr_code_id, uniq_window);

CREATE UNIQUE INDEX IF NOT EXISTS uq_qr_codes_token
ON public.qr_codes (token);

-- Ensure create_business_qr_code uses public schema explicitly and sets search_path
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