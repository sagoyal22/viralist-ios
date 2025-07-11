-- Add RLS policy to task_submissions table to only allow verified influencers to submit
CREATE POLICY "Only verified influencers can insert task submissions"
ON public.task_submissions
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.influencers 
    WHERE user_id = auth.uid() 
    AND (is_verified = true OR verification_status = 'approved')
  )
);