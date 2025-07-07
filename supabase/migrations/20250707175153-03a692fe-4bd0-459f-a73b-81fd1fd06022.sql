
-- Add RLS policy to allow admins to view all task submissions
CREATE POLICY "Admins can view all task submissions" 
ON public.task_submissions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM public.admin_users 
    WHERE user_id = auth.uid() 
    AND role IN ('developer', 'moderator')
  )
);
