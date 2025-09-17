-- Ensure admins can view all tasks regardless of status
DROP POLICY IF EXISTS "Admins can view all tasks" ON public.tasks;
CREATE POLICY "Admins can view all tasks"
ON public.tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
      AND admin_users.role IN ('developer','moderator')
  )
);

-- Attach trigger to create voucher automatically when a submission is approved
DROP TRIGGER IF EXISTS trg_create_voucher_on_approval ON public.task_submissions;
CREATE TRIGGER trg_create_voucher_on_approval
AFTER UPDATE ON public.task_submissions
FOR EACH ROW
EXECUTE FUNCTION public.create_voucher_on_approval();

-- Attach trigger to enforce task capacity on approval
DROP TRIGGER IF EXISTS trg_enforce_task_capacity_on_approval ON public.task_submissions;
CREATE TRIGGER trg_enforce_task_capacity_on_approval
AFTER UPDATE ON public.task_submissions
FOR EACH ROW
EXECUTE FUNCTION public.enforce_task_capacity_on_approval();