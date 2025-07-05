
-- Add unique constraints to prevent duplicate handles during normal operation
-- but allow reuse after user deletion (due to CASCADE DELETE)
ALTER TABLE public.influencers 
ADD CONSTRAINT unique_instagram_handle UNIQUE(instagram_handle);

ALTER TABLE public.influencers 
ADD CONSTRAINT unique_tiktok_handle UNIQUE(tiktok_handle);

-- Also add unique constraint for viral_username to prevent conflicts
ALTER TABLE public.influencers 
ADD CONSTRAINT unique_viral_username UNIQUE(viral_username);

-- Ensure email is also unique in influencers table
ALTER TABLE public.influencers 
ADD CONSTRAINT unique_influencer_email UNIQUE(email);
