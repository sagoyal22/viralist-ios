
-- Add the new user to admin verification queue manually first
INSERT INTO public.admin_verification_queue (
  user_id, 
  instagram_handle, 
  follower_count, 
  status
) 
SELECT 
  i.user_id,
  i.instagram_handle,
  i.follower_count,
  'pending'
FROM public.influencers i
WHERE i.user_id = 'ddc078d1-61d0-40fb-9470-8e7778ce1d57'
AND NOT EXISTS (
  SELECT 1 FROM public.admin_verification_queue avq 
  WHERE avq.user_id = i.user_id
);

-- Create or replace the trigger function to automatically add influencers to admin queue
CREATE OR REPLACE FUNCTION public.handle_new_influencer_admin_queue()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert into admin verification queue when a new influencer is created
  INSERT INTO public.admin_verification_queue (
    user_id, 
    instagram_handle, 
    follower_count, 
    status
  ) VALUES (
    NEW.user_id, 
    NEW.instagram_handle, 
    NEW.follower_count, 
    'pending'
  )
  ON CONFLICT (user_id) DO UPDATE SET
    instagram_handle = EXCLUDED.instagram_handle,
    follower_count = EXCLUDED.follower_count,
    status = 'pending';
  
  RETURN NEW;
END;
$$;

-- Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS on_influencer_created_admin_queue ON public.influencers;
CREATE TRIGGER on_influencer_created_admin_queue
  AFTER INSERT OR UPDATE ON public.influencers
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_influencer_admin_queue();

-- Add unique constraint to prevent duplicate entries in admin queue
ALTER TABLE public.admin_verification_queue 
ADD CONSTRAINT admin_verification_queue_user_id_unique 
UNIQUE (user_id);
