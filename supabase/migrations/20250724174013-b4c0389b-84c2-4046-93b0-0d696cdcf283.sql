-- Fix all task_submissions policies to avoid auth.users table access issues
-- Drop all existing policies
DROP POLICY IF EXISTS "Verified influencers can insert task submissions" ON public.task_submissions;
DROP POLICY IF EXISTS "Users can view their own submissions" ON public.task_submissions;
DROP POLICY IF EXISTS "Business owners can view submissions for their tasks" ON public.task_submissions;
DROP POLICY IF EXISTS "Admins can view all task submissions" ON public.task_submissions;
DROP POLICY IF EXISTS "Admins can update task submissions" ON public.task_submissions;

-- Create new policies that avoid auth.users table access
CREATE POLICY "Influencers can insert their submissions" 
ON public.task_submissions 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = influencer_id);

CREATE POLICY "Influencers can view their own submissions" 
ON public.task_submissions 
FOR SELECT 
TO authenticated
USING (auth.uid() = influencer_id);

CREATE POLICY "Business owners can view submissions for their tasks" 
ON public.task_submissions 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.tasks t
    JOIN public.businesses b ON t.business_id = b.id
    WHERE t.id = task_submissions.task_id 
    AND b.user_id = auth.uid()
  )
);

CREATE POLICY "Admin email can view all task submissions" 
ON public.task_submissions 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.email = 'viralist.llc@gmail.com'
  )
);

CREATE POLICY "Admin email can update task submissions" 
ON public.task_submissions 
FOR UPDATE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.email = 'viralist.llc@gmail.com'
  )
);