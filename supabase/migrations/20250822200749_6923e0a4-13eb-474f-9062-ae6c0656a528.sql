-- Insert dummy business record for testing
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
    gen_random_uuid(),
    'Dummy Business',
    'restaurant'::industry_type,
    'Test City, TX',
    'https://via.placeholder.com/300x200.png?text=Dummy+Business',
    'A dummy business for testing purposes',
    true
);