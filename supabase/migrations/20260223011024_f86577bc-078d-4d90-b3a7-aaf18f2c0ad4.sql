
-- Drop the policy causing infinite recursion
DROP POLICY IF EXISTS "Influencers can view tasks they submitted to" ON public.tasks;
