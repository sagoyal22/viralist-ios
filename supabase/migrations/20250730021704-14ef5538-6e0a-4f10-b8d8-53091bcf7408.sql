-- Create admin verification codes table for 2FA
CREATE TABLE IF NOT EXISTS public.admin_verification_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  verification_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on admin verification codes
ALTER TABLE public.admin_verification_codes ENABLE ROW LEVEL SECURITY;

-- Create policies for admin verification codes
CREATE POLICY "Admin verification codes are accessible only to system" 
ON public.admin_verification_codes 
FOR ALL 
USING (false);

-- Create function to generate and store verification code
CREATE OR REPLACE FUNCTION public.generate_admin_verification_code(admin_email TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    verification_code TEXT;
    code_length INTEGER := 6;
    characters TEXT := '0123456789';
    i INTEGER;
BEGIN
    -- Generate random 6-digit verification code
    verification_code := '';
    FOR i IN 1..code_length LOOP
        verification_code := verification_code || substr(characters, floor(random() * length(characters) + 1)::integer, 1);
    END LOOP;
    
    -- Deactivate any existing codes for this email
    UPDATE public.admin_verification_codes 
    SET used = true 
    WHERE email = admin_email AND used = false;
    
    -- Insert new verification code (expires in 10 minutes)
    INSERT INTO public.admin_verification_codes (
        email, 
        verification_code, 
        expires_at
    ) VALUES (
        admin_email,
        verification_code,
        now() + interval '10 minutes'
    );
    
    RETURN verification_code;
END;
$$;

-- Create function to verify admin code
CREATE OR REPLACE FUNCTION public.verify_admin_code(admin_email TEXT, submitted_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    is_valid BOOLEAN := false;
BEGIN
    -- Check if code exists, is not used, and not expired
    UPDATE public.admin_verification_codes 
    SET used = true 
    WHERE email = admin_email 
    AND verification_code = submitted_code 
    AND used = false 
    AND expires_at > now()
    RETURNING true INTO is_valid;
    
    RETURN COALESCE(is_valid, false);
END;
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin_email(email_address TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    RETURN email_address = 'viralist.llc@gmail.com';
END;
$$;