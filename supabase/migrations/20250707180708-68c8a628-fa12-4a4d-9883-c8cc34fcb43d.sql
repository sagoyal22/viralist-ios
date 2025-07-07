
-- Add RLS policy to allow admins to update task submissions (approve/reject)
CREATE POLICY "Admins can update task submissions" 
ON public.task_submissions 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 
    FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);
