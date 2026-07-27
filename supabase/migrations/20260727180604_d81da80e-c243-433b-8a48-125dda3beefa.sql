CREATE TABLE public.saved_businesses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, business_id)
);

GRANT SELECT, INSERT, DELETE ON public.saved_businesses TO authenticated;
GRANT ALL ON public.saved_businesses TO service_role;

ALTER TABLE public.saved_businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved businesses"
ON public.saved_businesses FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can save businesses for themselves"
ON public.saved_businesses FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own saved businesses"
ON public.saved_businesses FOR DELETE TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX idx_saved_businesses_user ON public.saved_businesses(user_id, created_at DESC);