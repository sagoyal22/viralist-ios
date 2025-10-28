-- Fix permissions: allow anon (frontend) to call verification code functions
-- These functions are already protected by email validation logic

GRANT EXECUTE ON FUNCTION public.generate_admin_verification_code(text) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_admin_code(text, text) TO anon;

-- Also grant to authenticated for good measure
GRANT EXECUTE ON FUNCTION public.generate_admin_verification_code(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_admin_code(text, text) TO authenticated;