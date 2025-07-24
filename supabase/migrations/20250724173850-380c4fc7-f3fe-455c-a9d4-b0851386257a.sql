-- Fix the task_submissions insert policy to avoid auth.users table access
DROP POLICY IF EXISTS "Only verified influencers can insert task submissions" ON public.task_submissions;

-- Create a simpler policy that just checks the influencer exists and is verified
CREATE POLICY "Verified influencers can insert task submissions" 
ON public.task_submissions 
FOR INSERT 
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.influencers 
    WHERE influencers.user_id = auth.uid() 
    AND (influencers.is_verified = true OR influencers.verification_status = 'approved')
  )
);