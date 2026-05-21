DROP POLICY IF EXISTS "Admins can view all business requests" ON public.business_requests;
DROP POLICY IF EXISTS "Admins can update business requests" ON public.business_requests;
DROP POLICY IF EXISTS "Admins can delete business requests" ON public.business_requests;

DROP FUNCTION IF EXISTS public.is_user_admin(uuid);

CREATE OR REPLACE FUNCTION public.is_user_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = _user_id
      AND role IN ('developer', 'moderator')
  );
$$;

CREATE POLICY "Admins can view all business requests"
ON public.business_requests FOR SELECT TO authenticated
USING (public.is_user_admin(auth.uid()));

CREATE POLICY "Admins can update business requests"
ON public.business_requests FOR UPDATE TO authenticated
USING (public.is_user_admin(auth.uid()));

CREATE POLICY "Admins can delete business requests"
ON public.business_requests FOR DELETE TO authenticated
USING (public.is_user_admin(auth.uid()));