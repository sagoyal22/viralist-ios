
CREATE TABLE public.task_code_pool (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  code text NOT NULL,
  assigned_voucher_id uuid,
  assigned_influencer_id uuid,
  assigned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (task_id, code)
);

ALTER TABLE public.task_code_pool ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business owners manage their task code pool"
  ON public.task_code_pool
  FOR ALL
  USING (
    task_id IN (
      SELECT t.id FROM public.tasks t
      JOIN public.businesses b ON b.id = t.business_id
      WHERE b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    task_id IN (
      SELECT t.id FROM public.tasks t
      JOIN public.businesses b ON b.id = t.business_id
      WHERE b.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all task code pool"
  ON public.task_code_pool
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid()
      AND role IN ('developer','moderator')
    )
  );

CREATE POLICY "Influencers can view their assigned code"
  ON public.task_code_pool
  FOR SELECT
  USING (assigned_influencer_id = auth.uid());

CREATE INDEX idx_task_code_pool_task_unassigned
  ON public.task_code_pool(task_id)
  WHERE assigned_voucher_id IS NULL;

CREATE INDEX idx_task_code_pool_assigned_influencer
  ON public.task_code_pool(assigned_influencer_id);

-- Update voucher creation trigger to consume from pool when available
CREATE OR REPLACE FUNCTION public.create_voucher_on_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  voucher_code text;
  task_business_id uuid;
  business_name_snap text;
  business_city_snap text;
  task_title_snap text;
  task_custom_code text;
  existing_voucher_id uuid;
  new_voucher_id uuid;
  pool_row_id uuid;
  pool_code text;
  pool_count integer;
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN

    SELECT id INTO existing_voucher_id
    FROM vouchers
    WHERE task_id = NEW.task_id
      AND influencer_id = NEW.influencer_id
      AND approved_at >= NEW.submitted_at
    LIMIT 1;

    IF existing_voucher_id IS NOT NULL THEN
      RAISE NOTICE 'Voucher already exists for submission %, skipping creation', NEW.id;
      RETURN NEW;
    END IF;

    SELECT
      t.business_id, b.business_name, b.location, t.title, t.custom_voucher_prefix
    INTO
      task_business_id, business_name_snap, business_city_snap, task_title_snap, task_custom_code
    FROM tasks t
    JOIN businesses b ON b.id = t.business_id
    WHERE t.id = NEW.task_id;

    -- Check for code pool first
    SELECT COUNT(*) INTO pool_count
    FROM public.task_code_pool
    WHERE task_id = NEW.task_id;

    IF pool_count > 0 THEN
      -- Reserve a random unassigned code from the pool
      SELECT id, code INTO pool_row_id, pool_code
      FROM public.task_code_pool
      WHERE task_id = NEW.task_id
        AND assigned_voucher_id IS NULL
      ORDER BY random()
      LIMIT 1
      FOR UPDATE SKIP LOCKED;

      IF pool_row_id IS NULL THEN
        RAISE EXCEPTION 'No unassigned codes left in pool for task %', NEW.task_id;
      END IF;

      voucher_code := pool_code;
    ELSIF task_custom_code IS NOT NULL AND TRIM(task_custom_code) != '' THEN
      voucher_code := UPPER(TRIM(task_custom_code));
    ELSE
      voucher_code := 'VRL-' || UPPER(SUBSTR(MD5(NEW.id::text || random()::text), 1, 6));
    END IF;

    INSERT INTO public.vouchers (
      code, influencer_id, business_id, task_id, status, approved_at,
      business_name_snapshot, business_city_snapshot, task_title_snapshot
    ) VALUES (
      voucher_code, NEW.influencer_id, task_business_id, NEW.task_id, 'active',
      COALESCE(NEW.reviewed_at, now()),
      business_name_snap, business_city_snap, task_title_snap
    )
    RETURNING id INTO new_voucher_id;

    IF pool_row_id IS NOT NULL THEN
      UPDATE public.task_code_pool
      SET assigned_voucher_id = new_voucher_id,
          assigned_influencer_id = NEW.influencer_id,
          assigned_at = now()
      WHERE id = pool_row_id;
    END IF;

    RAISE NOTICE 'Created voucher % for submission %', voucher_code, NEW.id;
  END IF;

  RETURN NEW;
END;
$function$;
