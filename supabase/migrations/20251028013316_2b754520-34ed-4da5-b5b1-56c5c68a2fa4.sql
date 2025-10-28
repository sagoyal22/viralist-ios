-- Fix duplicate voucher creation on task approval
-- Add check to prevent creating voucher if one already exists for this submission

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
  existing_voucher_id uuid;
BEGIN
  -- Only create voucher if status changed to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    
    -- Check if a voucher already exists for this submission
    SELECT id INTO existing_voucher_id
    FROM vouchers
    WHERE task_id = NEW.task_id
      AND influencer_id = NEW.influencer_id
      AND approved_at >= NEW.submitted_at  -- Only check vouchers created after this submission
    LIMIT 1;
    
    -- If voucher already exists, skip creation
    IF existing_voucher_id IS NOT NULL THEN
      RAISE NOTICE 'Voucher already exists for submission %, skipping creation', NEW.id;
      RETURN NEW;
    END IF;
    
    -- Get business and task data for snapshots
    SELECT 
      t.business_id,
      b.business_name,
      b.location,
      t.title
    INTO 
      task_business_id,
      business_name_snap,
      business_city_snap,
      task_title_snap
    FROM tasks t
    JOIN businesses b ON b.id = t.business_id
    WHERE t.id = NEW.task_id;
    
    -- Generate voucher code
    voucher_code := 'VRL-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    
    -- Insert voucher with snapshots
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