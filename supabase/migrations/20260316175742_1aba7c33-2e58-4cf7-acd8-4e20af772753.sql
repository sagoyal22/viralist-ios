-- Add custom_voucher_prefix column to tasks table
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS custom_voucher_prefix text;

-- Update the create_voucher_on_approval trigger function to use custom prefix when set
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
  task_custom_prefix text;
  existing_voucher_id uuid;
  code_prefix text;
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
      task_custom_prefix
    FROM tasks t
    JOIN businesses b ON b.id = t.business_id
    WHERE t.id = NEW.task_id;
    
    IF task_custom_prefix IS NOT NULL AND TRIM(task_custom_prefix) != '' THEN
      code_prefix := UPPER(TRIM(task_custom_prefix));
    ELSE
      code_prefix := 'VRL';
    END IF;

    voucher_code := code_prefix || '-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    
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