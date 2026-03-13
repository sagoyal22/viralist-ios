ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS content_formats TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS inspiration_links TEXT[] DEFAULT '{}';