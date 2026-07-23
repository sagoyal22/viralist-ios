
CREATE OR REPLACE FUNCTION public.enforce_business_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  active_count integer;
BEGIN
  IF NEW.user_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO active_count
  FROM public.businesses
  WHERE user_id = NEW.user_id
    AND (deleted_at IS NULL);

  IF active_count >= 3 THEN
    RAISE EXCEPTION 'STORE_LIMIT_REACHED: A business account can have at most 3 stores.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_business_limit_trigger ON public.businesses;
CREATE TRIGGER enforce_business_limit_trigger
BEFORE INSERT ON public.businesses
FOR EACH ROW
EXECUTE FUNCTION public.enforce_business_limit();
