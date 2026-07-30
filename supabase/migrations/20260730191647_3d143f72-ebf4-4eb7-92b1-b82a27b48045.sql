UPDATE public.tasks SET redemption_method = 'swipe' WHERE redemption_method IS DISTINCT FROM 'swipe';
ALTER TABLE public.tasks ALTER COLUMN redemption_method SET DEFAULT 'swipe';