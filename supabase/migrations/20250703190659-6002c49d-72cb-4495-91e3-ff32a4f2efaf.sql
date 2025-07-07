
-- Update the RLS policy for businesses table to allow signup insertions
-- Drop the existing policy that's too restrictive
DROP POLICY IF EXISTS "Business owners can manage their business" ON public.businesses;

-- Create a new policy that allows users to insert their own business during signup
CREATE POLICY "Users can insert their own business" 
  ON public.businesses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create a separate policy for other operations (select, update, delete)
CREATE POLICY "Business owners can manage their business" 
  ON public.businesses 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Also ensure the "Anyone can view active businesses" policy exists for public viewing
CREATE POLICY "Anyone can view active businesses" 
  ON public.businesses 
  FOR SELECT 
  USING (is_active = true);
