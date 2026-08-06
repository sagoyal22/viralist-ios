CREATE OR REPLACE FUNCTION public.admin_remove_ambassador(p_ambassador_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_deleted integer;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  DELETE FROM public.ambassador_referrals WHERE ambassador_id = p_ambassador_id;
  DELETE FROM public.ambassadors WHERE id = p_ambassador_id;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;

  RETURN jsonb_build_object('success', v_deleted > 0);
END; $function$;