-- Clear existing admin verification codes to reset rate limit
DELETE FROM public.admin_verification_codes 
WHERE email = 'viralist.llc@gmail.com';