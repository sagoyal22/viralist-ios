CREATE OR REPLACE FUNCTION public.get_business_qr_analytics(p_business_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    result JSONB;
    total_scans INTEGER;
    scans_30_days JSONB;
    scans_7_days INTEGER;
BEGIN
    -- Check business access (owner or active staff)
    IF NOT EXISTS (
        SELECT 1 FROM public.businesses 
        WHERE id = p_business_id AND user_id = auth.uid()
    ) AND NOT public.is_business_staff(auth.uid(), p_business_id) THEN
        RAISE EXCEPTION 'Business not found or access denied';
    END IF;
    
    SELECT COALESCE(SUM(v.scans), 0)
    INTO total_scans
    FROM public.qr_scans_per_code v
    JOIN public.qr_codes q ON q.id = v.qr_code_id
    WHERE q.business_id = p_business_id;
    
    SELECT COALESCE(COUNT(*), 0)
    INTO scans_7_days
    FROM public.qr_scan_events se
    JOIN public.qr_codes q ON q.id = se.qr_code_id
    WHERE q.business_id = p_business_id
    AND se.occurred_at >= (now() - interval '7 days');
    
    SELECT jsonb_agg(
        jsonb_build_object('date', scan_date, 'scans', scan_count) ORDER BY scan_date
    )
    INTO scans_30_days
    FROM (
        SELECT DATE(se.occurred_at) as scan_date, COUNT(*) as scan_count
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
$function$;