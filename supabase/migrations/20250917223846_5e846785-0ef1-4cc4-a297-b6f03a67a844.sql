-- Backfill vouchers for already approved submissions that don't have a voucher yet
INSERT INTO public.vouchers (code, influencer_id, business_id, task_id, status, approved_at)
SELECT 
  'VRL-' || UPPER(SUBSTR(MD5(ts.id::text || random()::text), 1, 6)) AS code,
  ts.influencer_id,
  t.business_id,
  ts.task_id,
  'active'::text,
  COALESCE(ts.reviewed_at, now())
FROM public.task_submissions ts
JOIN public.tasks t ON t.id = ts.task_id
WHERE ts.status = 'approved'
  AND NOT EXISTS (
    SELECT 1 FROM public.vouchers v
    WHERE v.influencer_id = ts.influencer_id
      AND v.task_id = ts.task_id
      AND v.approved_at = COALESCE(ts.reviewed_at, ts.submitted_at)
  );