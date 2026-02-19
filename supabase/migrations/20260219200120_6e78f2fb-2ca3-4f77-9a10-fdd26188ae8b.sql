
-- Allow staff to view voucher_redemptions for their business
CREATE POLICY "Staff can view redemptions for their business"
ON public.voucher_redemptions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.business_staff
    WHERE business_staff.user_id = auth.uid()
    AND business_staff.business_id = voucher_redemptions.business_id
    AND business_staff.status = 'active'
  )
);
