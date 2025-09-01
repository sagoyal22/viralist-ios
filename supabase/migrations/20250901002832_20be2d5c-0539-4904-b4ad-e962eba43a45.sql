-- Create function to generate voucher when submission is approved
CREATE OR REPLACE FUNCTION public.create_voucher_on_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  voucher_code text;
  task_business_id uuid;
BEGIN
  -- Only create voucher if status changed to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    
    -- Get business_id from the task
    SELECT business_id INTO task_business_id
    FROM tasks
    WHERE id = NEW.task_id;
    
    -- Generate voucher code
    voucher_code := 'VRL-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    
    -- Insert voucher
    INSERT INTO public.vouchers (
      code,
      influencer_id,
      business_id,
      task_id,
      status,
      approved_at
    ) VALUES (
      voucher_code,
      NEW.influencer_id,
      task_business_id,
      NEW.task_id,
      'active',
      COALESCE(NEW.reviewed_at, now())
    );
    
    RAISE NOTICE 'Created voucher % for submission %', voucher_code, NEW.id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create trigger to automatically create vouchers on approval
DROP TRIGGER IF EXISTS create_voucher_on_approval_trigger ON public.task_submissions;
CREATE TRIGGER create_voucher_on_approval_trigger
  AFTER UPDATE ON public.task_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.create_voucher_on_approval();

-- Backfill existing approved submissions with vouchers
INSERT INTO public.vouchers (code, influencer_id, business_id, task_id, status, approved_at)
SELECT
  'VRL-' || UPPER(SUBSTR(MD5(ts.id::text || gen_random_uuid()::text), 1, 6)) as code,
  ts.influencer_id,
  t.business_id,
  ts.task_id,
  'active' as status,
  COALESCE(ts.reviewed_at, ts.submitted_at) as approved_at
FROM public.task_submissions ts
JOIN public.tasks t ON t.id = ts.task_id
LEFT JOIN public.vouchers v ON v.task_id = ts.task_id AND v.influencer_id = ts.influencer_id
WHERE ts.status = 'approved'
  AND v.id IS NULL;