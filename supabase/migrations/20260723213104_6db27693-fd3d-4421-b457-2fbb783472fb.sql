CREATE OR REPLACE FUNCTION public.enforce_business_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  active_count integer;
BEGIN
  IF NEW.user_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO active_count
  FROM public.businesses
  WHERE user_id = NEW.user_id;

  IF active_count >= 3 THEN
    RAISE EXCEPTION 'STORE_LIMIT_REACHED: A business account can have at most 3 stores.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$function$;