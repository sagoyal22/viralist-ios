-- Fix ambiguous reference in generate_qr_token and ensure proper search_path
CREATE OR REPLACE FUNCTION public.generate_qr_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_token TEXT;
    counter INTEGER := 0;
BEGIN
    LOOP
        -- Generate 8 character token
        v_token := upper(substr(md5((random()::text || clock_timestamp()::text)), 1, 8));
        
        -- Check if token exists (qualify column to avoid ambiguity)
        IF NOT EXISTS (SELECT 1 FROM public.qr_codes qc WHERE qc.token = v_token) THEN
            EXIT;
        END IF;
        
        counter := counter + 1;
        IF counter > 100 THEN
            RAISE EXCEPTION 'Unable to generate unique token';
        END IF;
    END LOOP;
    
    RETURN v_token;
END;
$$;