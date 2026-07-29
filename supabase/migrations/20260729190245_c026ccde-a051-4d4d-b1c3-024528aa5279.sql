CREATE OR REPLACE FUNCTION public.is_business_staff(p_user_id uuid, p_business_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_staff bs
    JOIN public.businesses b_staff ON b_staff.id = bs.business_id
    JOIN public.businesses b_target ON b_target.id = p_business_id
    WHERE bs.user_id = p_user_id
      AND bs.status = 'active'
      AND b_staff.user_id = b_target.user_id
  )
$function$;