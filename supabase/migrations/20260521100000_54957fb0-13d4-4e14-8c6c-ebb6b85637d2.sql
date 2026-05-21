CREATE TABLE public.business_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requested_by UUID NOT NULL,
  business_name TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_business_requests_status ON public.business_requests(status, created_at DESC);

ALTER TABLE public.business_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can submit business requests"
ON public.business_requests FOR INSERT TO authenticated
WITH CHECK (auth.uid() = requested_by);

CREATE POLICY "Admins can view all business requests"
ON public.business_requests FOR SELECT TO authenticated
USING (public.is_user_admin(auth.uid()));

CREATE POLICY "Admins can update business requests"
ON public.business_requests FOR UPDATE TO authenticated
USING (public.is_user_admin(auth.uid()));

CREATE POLICY "Admins can delete business requests"
ON public.business_requests FOR DELETE TO authenticated
USING (public.is_user_admin(auth.uid()));