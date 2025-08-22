-- Insert dummy business record for testing using existing user_id
INSERT INTO public.businesses (
    id,
    user_id,
    business_name,
    industry,
    location,
    logo_url,
    description,
    is_active
) VALUES (
    gen_random_uuid(),
    'f973f06e-a639-4cc5-a7e2-7f506b575c7a',
    'Dummy Business',
    'restaurant'::industry_type,
    'Test City, TX',
    'https://via.placeholder.com/300x200.png?text=Dummy+Business',
    'A dummy business for testing purposes',
    true
);