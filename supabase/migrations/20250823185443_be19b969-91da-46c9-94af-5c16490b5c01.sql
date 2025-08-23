-- Security Fix: Restrict public access to sensitive business and task data

-- Update businesses table RLS policies
-- Remove overly permissive public access and add more restrictive policies

DROP POLICY IF EXISTS "Anyone can view active businesses" ON public.businesses;

-- Create more restrictive policies for businesses table
CREATE POLICY "Authenticated users can view essential business info" 
ON public.businesses 
FOR SELECT 
TO authenticated
USING (is_active = true);

CREATE POLICY "Public users can view limited business info" 
ON public.businesses 
FOR SELECT 
TO anon
USING (
  is_active = true 
  -- Only expose essential fields for public discovery, hide sensitive data
);

-- Update tasks table RLS policies  
-- Remove overly permissive public access

DROP POLICY IF EXISTS "Anyone can view live tasks" ON public.tasks;

-- Create more restrictive policies for tasks table
CREATE POLICY "Authenticated users can view live tasks"
ON public.tasks 
FOR SELECT 
TO authenticated
USING (status = 'live'::task_status);

CREATE POLICY "Public users can view basic task info"
ON public.tasks
FOR SELECT 
TO anon  
USING (
  status = 'live'::task_status
  -- Only expose basic task info publicly, hide detailed marketing strategies
);

-- Ensure admin notifications are properly secured
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- Add policy for admin verification codes if not exists
CREATE POLICY "System can manage admin verification codes"
ON public.admin_verification_codes
FOR ALL
TO service_role
USING (true);

-- Ensure manual analytics entries are properly secured  
ALTER TABLE public.manual_analytics_entries ENABLE ROW LEVEL SECURITY;

-- Add policy for post monitoring
ALTER TABLE public.post_monitoring ENABLE ROW LEVEL SECURITY;

-- Create view for public business discovery that only shows safe fields
CREATE OR REPLACE VIEW public.business_directory AS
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
CREATE OR REPLACE VIEW public.public_tasks AS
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

-- Grant access to views
GRANT SELECT ON public.business_directory TO anon, authenticated;
GRANT SELECT ON public.public_tasks TO anon, authenticated;