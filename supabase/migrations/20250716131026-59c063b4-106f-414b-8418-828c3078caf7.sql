-- Add RLS policy to allow business owners to view task submissions for their businesses
CREATE POLICY "Business owners can view submissions for their tasks" 
ON public.task_submissions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM public.tasks t
    JOIN public.businesses b ON t.business_id = b.id
    WHERE t.id = task_submissions.task_id 
    AND b.user_id = auth.uid()
  )
);