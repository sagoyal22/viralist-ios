
-- Add expires_at to tasks table (null = indefinite)
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT NULL;

-- Add expires_at to vouchers table (null = indefinite)
ALTER TABLE public.vouchers
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT NULL;
