
ALTER TABLE public.vouchers
  ADD COLUMN IF NOT EXISTS reward_first_viewed_at timestamptz;

CREATE OR REPLACE FUNCTION public.mark_reward_viewed(p_task_id uuid)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_ts timestamptz;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  UPDATE public.vouchers
     SET reward_first_viewed_at = now()
   WHERE task_id = p_task_id
     AND influencer_id = v_uid
     AND reward_first_viewed_at IS NULL
   RETURNING reward_first_viewed_at INTO v_ts;

  IF v_ts IS NULL THEN
    SELECT reward_first_viewed_at INTO v_ts
      FROM public.vouchers
     WHERE task_id = p_task_id
       AND influencer_id = v_uid
     LIMIT 1;
  END IF;

  RETURN v_ts;
END;
$$;
