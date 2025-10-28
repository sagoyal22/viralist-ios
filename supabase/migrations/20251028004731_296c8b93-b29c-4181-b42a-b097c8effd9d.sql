-- Allow authenticated users to insert their own verification requests
CREATE POLICY "Users can insert their own verification request"
ON public.admin_verification_queue
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);