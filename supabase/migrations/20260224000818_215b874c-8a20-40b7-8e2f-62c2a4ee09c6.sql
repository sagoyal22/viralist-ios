-- Allow business owners to see influencer profiles only for influencers with vouchers at their business
CREATE POLICY "Business owners can view influencers with vouchers at their business"
ON public.influencers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.vouchers v
    JOIN public.businesses b ON b.id = v.business_id
    WHERE v.influencer_id = influencers.user_id
    AND b.user_id = auth.uid()
  )
);

-- Allow staff to see influencer profiles only for influencers with vouchers at their business
CREATE POLICY "Staff can view influencers with vouchers at their business"
ON public.influencers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.vouchers v
    JOIN public.business_staff bs ON bs.business_id = v.business_id
    WHERE v.influencer_id = influencers.user_id
    AND bs.user_id = auth.uid()
    AND bs.status = 'active'
  )
);

-- Allow staff to view vouchers for their business (needed for the join in fetchRedemptions)
CREATE POLICY "Staff can view vouchers for their business"
ON public.vouchers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.business_staff
    WHERE business_staff.user_id = auth.uid()
    AND business_staff.business_id = vouchers.business_id
    AND business_staff.status = 'active'
  )
);