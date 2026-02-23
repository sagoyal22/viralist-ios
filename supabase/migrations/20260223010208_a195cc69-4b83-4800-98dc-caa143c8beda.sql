-- Allow influencers to view tasks they have submissions for (even if deleted/paused)
CREATE POLICY "Influencers can view tasks they submitted to"
ON public.tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM task_submissions ts
    WHERE ts.task_id = tasks.id
    AND ts.influencer_id = auth.uid()
  )
);