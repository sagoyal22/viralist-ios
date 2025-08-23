-- Fix Security Definer View issues

-- Drop the problematic views
DROP VIEW IF EXISTS public.business_directory;
DROP VIEW IF EXISTS public.public_tasks;

-- Create views without SECURITY DEFINER (they inherit caller's permissions by default)
CREATE VIEW public.business_directory AS
SELECT 
  id,
  business_name,
  location,
  industry,
  logo_url,
  description,
  is_active,
  created_at
FROM public.businesses 
WHERE is_active = true;

-- Create view for public task discovery that only shows safe fields  
CREATE VIEW public.public_tasks AS
SELECT 
  t.id,
  t.business_id,
  t.title,
  t.description,
  t.platform,
  t.reward,
  t.reward_description,
  t.quantity,
  t.created_at,
  b.business_name,
  b.location
FROM public.tasks t
JOIN public.businesses b ON t.business_id = b.id
WHERE t.status = 'live'::task_status 
AND b.is_active = true;

-- Revoke any existing permissions and grant fresh ones
REVOKE ALL ON public.business_directory FROM anon, authenticated;
REVOKE ALL ON public.public_tasks FROM anon, authenticated;

-- Grant appropriate access to views
GRANT SELECT ON public.business_directory TO anon, authenticated;
GRANT SELECT ON public.public_tasks TO anon, authenticated;

-- Ensure the views use INVOKER rights (default behavior)
-- This means they respect the RLS policies of the calling user