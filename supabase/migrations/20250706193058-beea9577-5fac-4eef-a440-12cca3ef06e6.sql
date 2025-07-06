
-- Fix profile images storage policies completely
DROP POLICY IF EXISTS "Anyone can view profile images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload profile images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own profile images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile images" ON storage.objects;

-- Create completely permissive policies for profile images
CREATE POLICY "Public access to profile images"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-images');

CREATE POLICY "Authenticated users can insert profile images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can update profile images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'profile-images' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete profile images"
ON storage.objects FOR DELETE
USING (bucket_id = 'profile-images' AND auth.role() = 'authenticated');

-- Clear all social media handles from existing records
UPDATE influencers SET 
  instagram_handle = NULL,
  tiktok_handle = NULL;

-- Redesign database: Create user_accounts table to link email and social media as key-value pairs
CREATE TABLE IF NOT EXISTS public.user_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  instagram_handle TEXT,
  tiktok_handle TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_user_account UNIQUE(user_id),
  CONSTRAINT unique_email UNIQUE(email),
  CONSTRAINT unique_instagram UNIQUE(instagram_handle),
  CONSTRAINT unique_tiktok UNIQUE(tiktok_handle),
  CONSTRAINT require_social_media CHECK (instagram_handle IS NOT NULL OR tiktok_handle IS NOT NULL)
);

-- Enable RLS on user_accounts
ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_accounts
CREATE POLICY "Users can manage their own account"
ON public.user_accounts FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Update influencers table to reference user_accounts
ALTER TABLE public.influencers 
DROP CONSTRAINT IF EXISTS influencers_username_key;

-- Add foreign key to user_accounts
ALTER TABLE public.influencers 
ADD COLUMN IF NOT EXISTS user_account_id UUID REFERENCES public.user_accounts(id) ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_user_accounts_user_id ON public.user_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_influencers_user_account_id ON public.influencers(user_account_id);
