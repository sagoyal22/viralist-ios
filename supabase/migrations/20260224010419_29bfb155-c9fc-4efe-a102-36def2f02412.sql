-- Allow admins to view all influencer profiles
CREATE POLICY "Admins can view all influencers"
ON public.influencers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
    AND admin_users.role IN ('developer', 'moderator')
  )
);