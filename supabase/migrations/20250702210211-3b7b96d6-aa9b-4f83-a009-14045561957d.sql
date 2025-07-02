
-- Add reward_description field to tasks table and remove old reward field
ALTER TABLE public.tasks 
ADD COLUMN reward_description TEXT;

-- Update existing tasks to have a default reward description
UPDATE public.tasks 
SET reward_description = 'Free item (value: $' || reward::text || ')'
WHERE reward_description IS NULL;

-- Make reward_description required
ALTER TABLE public.tasks 
ALTER COLUMN reward_description SET NOT NULL;

-- Add repeat_allowed field
ALTER TABLE public.tasks 
ADD COLUMN repeat_allowed BOOLEAN DEFAULT false;

-- Update RLS policies to allow business owners to manage their tasks
CREATE POLICY "Business owners can manage their tasks" 
  ON public.tasks 
  FOR ALL 
  USING (
    business_id IN (
      SELECT id FROM public.businesses 
      WHERE user_id = auth.uid()
    )
  );

-- Update businesses table to allow business owners to manage their data
CREATE POLICY "Business owners can manage their business" 
  ON public.businesses 
  FOR ALL 
  USING (auth.uid() = user_id);
