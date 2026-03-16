CREATE OR REPLACE FUNCTION public.create_voucher_on_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  voucher_code text;
  task_business_id uuid;
  business_name_snap text;
  business_city_snap text;
  task_title_snap text;
  task_custom_code text;
  existing_voucher_id uuid;
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    
    SELECT id INTO existing_voucher_id
    FROM vouchers
    WHERE task_id = NEW.task_id
      AND influencer_id = NEW.influencer_id
      AND approved_at >= NEW.submitted_at
    LIMIT 1;
    
    IF existing_voucher_id IS NOT NULL THEN
      RAISE NOTICE 'Voucher already exists for submission %, skipping creation', NEW.id;
      RETURN NEW;
    END IF;
    
    SELECT 
      t.business_id,
      b.business_name,
      b.location,
      t.title,
      t.custom_voucher_prefix
    INTO 
      task_business_id,
      business_name_snap,
      business_city_snap,
      task_title_snap,
      task_custom_code
    FROM tasks t
    JOIN businesses b ON b.id = t.business_id
    WHERE t.id = NEW.task_id;
    
    -- If a fixed custom code is set, use it directly; otherwise generate a unique VRL code
    IF task_custom_code IS NOT NULL AND TRIM(task_custom_code) != '' THEN
      voucher_code := UPPER(TRIM(task_custom_code));
    ELSE
      voucher_code := 'VRL-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    END IF;

    INSERT INTO public.vouchers (
      code,
      influencer_id,
      business_id,
      task_id,
      status,
      approved_at,
      business_name_snapshot,
      business_city_snapshot,
      task_title_snapshot
    ) VALUES (
      voucher_code,
      NEW.influencer_id,
      task_business_id,
      NEW.task_id,
      'active',
      COALESCE(NEW.reviewed_at, now()),
      business_name_snap,
      business_city_snap,
      task_title_snap
    );
    
    RAISE NOTICE 'Created voucher % for submission %', voucher_code, NEW.id;
  END IF;
  
  RETURN NEW;
END;
$function$;