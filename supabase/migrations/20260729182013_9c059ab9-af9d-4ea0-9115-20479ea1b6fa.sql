-- Businesses: staff can view + update their business
CREATE POLICY "Staff can view their business"
ON public.businesses FOR SELECT TO authenticated
USING (public.is_business_staff(auth.uid(), id));

CREATE POLICY "Staff can update their business"
ON public.businesses FOR UPDATE TO authenticated
USING (public.is_business_staff(auth.uid(), id))
WITH CHECK (public.is_business_staff(auth.uid(), id));

-- Tasks: staff can manage campaigns of their business
CREATE POLICY "Staff can manage their business tasks"
ON public.tasks FOR ALL TO authenticated
USING (public.is_business_staff(auth.uid(), business_id))
WITH CHECK (public.is_business_staff(auth.uid(), business_id));

-- Task submissions: staff can view + review
CREATE POLICY "Staff can view submissions for their business"
ON public.task_submissions FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.tasks t
  WHERE t.id = task_submissions.task_id
    AND public.is_business_staff(auth.uid(), t.business_id)
));

CREATE POLICY "Staff can review submissions for their business"
ON public.task_submissions FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.tasks t
  WHERE t.id = task_submissions.task_id
    AND public.is_business_staff(auth.uid(), t.business_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.tasks t
  WHERE t.id = task_submissions.task_id
    AND public.is_business_staff(auth.uid(), t.business_id)
));

-- QR codes
CREATE POLICY "Staff can view their business QR codes"
ON public.qr_codes FOR SELECT TO authenticated
USING (public.is_business_staff(auth.uid(), business_id));

-- QR scan data
CREATE POLICY "Staff can view their business QR scan data"
ON public.qr_scans_daily FOR SELECT TO authenticated
USING (public.is_business_staff(auth.uid(), business_id));

CREATE POLICY "Staff can view their business scan events"
ON public.qr_scan_events FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.qr_codes qc
  WHERE qc.id = qr_scan_events.qr_code_id
    AND public.is_business_staff(auth.uid(), qc.business_id)
));

-- Analytics
CREATE POLICY "Staff can view their business analytics"
ON public.business_analytics FOR SELECT TO authenticated
USING (public.is_business_staff(auth.uid(), business_id));

-- Code pools
CREATE POLICY "Staff can view their business task code pool"
ON public.task_code_pool FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.tasks t
  WHERE t.id = task_code_pool.task_id
    AND public.is_business_staff(auth.uid(), t.business_id)
));