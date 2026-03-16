-- Add phone_number column to influencers table
ALTER TABLE public.influencers ADD COLUMN IF NOT EXISTS phone_number text;

-- Create index for phone number lookups
CREATE INDEX IF NOT EXISTS idx_influencers_phone_number ON public.influencers(phone_number);