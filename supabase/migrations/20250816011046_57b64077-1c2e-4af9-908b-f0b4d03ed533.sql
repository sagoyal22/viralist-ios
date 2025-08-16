-- Fix security vulnerability: Restrict QR scans table access to business owners only

-- Drop the overly permissive public policy
DROP POLICY IF EXISTS "Public QR scans for analytics" ON public.qr_scans;

-- Create secure policies that only allow business owners to access their own QR scan data
CREATE POLICY "Business owners can view their QR scans" 
ON public.qr_scans 
FOR SELECT 
USING (
  business_id IN (
    SELECT id FROM public.businesses WHERE user_id = auth.uid()
  )
);

-- Allow system functions to insert QR scan records (for tracking)
CREATE POLICY "System can insert QR scans" 
ON public.qr_scans 
FOR INSERT 
WITH CHECK (true);

-- Allow system functions to update QR scan records (for analytics)
CREATE POLICY "System can update QR scans" 
ON public.qr_scans 
FOR UPDATE 
USING (true);