-- Create QR codes table
CREATE TABLE public.qr_codes (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    campaign_id UUID DEFAULT NULL,
    token TEXT NOT NULL UNIQUE,
    target_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create QR scan events table
CREATE TABLE public.qr_scan_events (
    id BIGSERIAL PRIMARY KEY,
    qr_code_id UUID NOT NULL REFERENCES public.qr_codes(id) ON DELETE CASCADE,
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    ua TEXT,
    ip_hash TEXT,
    cookie_fp TEXT,
    uniq_window TEXT NOT NULL
);

-- Add unique index for deduplication
CREATE UNIQUE INDEX idx_qr_scan_events_dedupe ON public.qr_scan_events(qr_code_id, uniq_window);

-- Create view for aggregated scans
CREATE VIEW public.qr_scans_per_code AS
SELECT 
    qr_code_id,
    COUNT(*) as scans
FROM public.qr_scan_events
GROUP BY qr_code_id;

-- Enable RLS
ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_scan_events ENABLE ROW LEVEL SECURITY;

-- RLS policies for qr_codes
CREATE POLICY "Business owners can manage their QR codes"
ON public.qr_codes
FOR ALL
USING (business_id IN (
    SELECT id FROM public.businesses WHERE user_id = auth.uid()
));

CREATE POLICY "Public can view QR codes for redirects"
ON public.qr_codes
FOR SELECT
USING (true);

-- RLS policies for qr_scan_events (server-only inserts)
CREATE POLICY "Service role can insert scan events"
ON public.qr_scan_events
FOR INSERT
WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Business owners can view their scan events"
ON public.qr_scan_events
FOR SELECT
USING (qr_code_id IN (
    SELECT qc.id FROM public.qr_codes qc
    JOIN public.businesses b ON b.id = qc.business_id
    WHERE b.user_id = auth.uid()
));

-- Function to generate QR token
CREATE OR REPLACE FUNCTION public.generate_qr_token()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    token TEXT;
    counter INTEGER := 0;
BEGIN
    LOOP
        -- Generate 8 character token
        token := upper(substr(md5(random()::text), 1, 8));
        
        -- Check if token exists
        IF NOT EXISTS (SELECT 1 FROM public.qr_codes WHERE token = token) THEN
            EXIT;
        END IF;
        
        counter := counter + 1;
        IF counter > 100 THEN
            RAISE EXCEPTION 'Unable to generate unique token';
        END IF;
    END LOOP;
    
    RETURN token;
END;
$$;

-- Function to create QR code for business
CREATE OR REPLACE FUNCTION public.create_business_qr_code(p_business_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    qr_token TEXT;
    target_url TEXT;
BEGIN
    -- Check if business exists and user owns it
    IF NOT EXISTS (
        SELECT 1 FROM public.businesses 
        WHERE id = p_business_id AND user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Business not found or access denied';
    END IF;
    
    -- Check if QR code already exists for this business
    SELECT token INTO qr_token
    FROM public.qr_codes
    WHERE business_id = p_business_id;
    
    IF qr_token IS NOT NULL THEN
        RETURN qr_token;
    END IF;
    
    -- Generate new token and target URL
    qr_token := generate_qr_token();
    target_url := 'https://viralist.live/qr/' || p_business_id::text;
    
    -- Insert QR code record
    INSERT INTO public.qr_codes (business_id, token, target_url)
    VALUES (p_business_id, qr_token, target_url);
    
    RETURN qr_token;
END;
$$;

-- Function to get QR scan analytics for business
CREATE OR REPLACE FUNCTION public.get_business_qr_analytics(p_business_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    result JSONB;
    total_scans INTEGER;
    scans_30_days JSONB;
    scans_7_days INTEGER;
BEGIN
    -- Check business access
    IF NOT EXISTS (
        SELECT 1 FROM public.businesses 
        WHERE id = p_business_id AND user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Business not found or access denied';
    END IF;
    
    -- Get total scans
    SELECT COALESCE(SUM(v.scans), 0)
    INTO total_scans
    FROM public.qr_scans_per_code v
    JOIN public.qr_codes q ON q.id = v.qr_code_id
    WHERE q.business_id = p_business_id;
    
    -- Get scans in last 7 days
    SELECT COALESCE(COUNT(*), 0)
    INTO scans_7_days
    FROM public.qr_scan_events se
    JOIN public.qr_codes q ON q.id = se.qr_code_id
    WHERE q.business_id = p_business_id
    AND se.occurred_at >= (now() - interval '7 days');
    
    -- Get daily scans for last 30 days
    SELECT jsonb_agg(
        jsonb_build_object(
            'date', scan_date,
            'scans', scan_count
        ) ORDER BY scan_date
    )
    INTO scans_30_days
    FROM (
        SELECT 
            DATE(se.occurred_at) as scan_date,
            COUNT(*) as scan_count
        FROM public.qr_scan_events se
        JOIN public.qr_codes q ON q.id = se.qr_code_id
        WHERE q.business_id = p_business_id
        AND se.occurred_at >= (now() - interval '30 days')
        GROUP BY DATE(se.occurred_at)
        ORDER BY DATE(se.occurred_at)
    ) daily_scans;
    
    result := jsonb_build_object(
        'total_scans', total_scans,
        'scans_7_days', scans_7_days,
        'scans_30_days', COALESCE(scans_30_days, '[]'::jsonb)
    );
    
    RETURN result;
END;
$$;