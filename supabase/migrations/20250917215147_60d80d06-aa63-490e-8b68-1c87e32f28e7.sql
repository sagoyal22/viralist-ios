-- Enforce task capacity based on APPROVED submissions and auto-reject pending when full
-- 1) Trigger function
CREATE OR REPLACE FUNCTION public.enforce_task_capacity_on_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quantity integer;
  v_approved integer;
BEGIN
  -- Only act when status changed to approved
  IF TG_OP = 'UPDATE' AND NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    -- Get task capacity
    SELECT quantity INTO v_quantity
    FROM public.tasks
    WHERE id = NEW.task_id;

    IF v_quantity IS NULL THEN
      RETURN NEW;
    END IF;

    -- Count approved submissions for this task
    SELECT COUNT(*) INTO v_approved
    FROM public.task_submissions
    WHERE task_id = NEW.task_id
      AND status = 'approved';

    -- If capacity reached or exceeded, mark task full and reject all remaining pending
    IF v_approved >= v_quantity THEN
      -- Mark task as full
      UPDATE public.tasks
      SET status = 'full', updated_at = now()
      WHERE id = NEW.task_id AND status <> 'full';

      -- Reject any outstanding pending submissions for this task
      UPDATE public.task_submissions
      SET status = 'rejected', reviewed_at = now()
      WHERE task_id = NEW.task_id AND status = 'pending';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 2) Create trigger on task_submissions status updates
DROP TRIGGER IF EXISTS trg_enforce_task_capacity_on_approval ON public.task_submissions;
CREATE TRIGGER trg_enforce_task_capacity_on_approval
AFTER UPDATE OF status ON public.task_submissions
FOR EACH ROW
EXECUTE FUNCTION public.enforce_task_capacity_on_approval();
