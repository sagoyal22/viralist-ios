
-- Fix the RLS policy for businesses table to properly handle signup insertions
-- First, drop the existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can insert their own business" ON public.businesses;
DROP POLICY IF EXISTS "Business owners can manage their business" ON public.businesses;
DROP POLICY IF EXISTS "Anyone can view active businesses" ON public.businesses;

-- Create a policy that allows users to insert their own business during signup
CREATE POLICY "Users can insert their own business" 
  ON public.businesses 
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create a policy for selecting, updating, and deleting (separate from insert)
CREATE POLICY "Business owners can manage their business" 
  ON public.businesses 
  FOR ALL 
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy for public viewing of active businesses
CREATE POLICY "Anyone can view active businesses" 
  ON public.businesses 
  FOR SELECT 
  TO anon, authenticated
  USING (is_active = true);
