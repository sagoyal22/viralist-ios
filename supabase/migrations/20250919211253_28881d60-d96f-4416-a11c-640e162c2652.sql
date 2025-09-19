-- Add RLS policies for offers table to hide offers from suspended/deleted businesses
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS influencers_read_active_offers ON public.offers;
CREATE POLICY influencers_read_active_offers
  ON public.offers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.businesses b
      WHERE b.id = offers.business_id
        AND b.status = 'active'
        AND b.deleted_at IS NULL
    )
  );