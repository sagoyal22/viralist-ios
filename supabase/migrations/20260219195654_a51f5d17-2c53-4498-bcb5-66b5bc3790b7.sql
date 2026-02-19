
-- Create business_staff table
CREATE TABLE public.business_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  user_id uuid,
  status text NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'removed')),
  invite_token text UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  invited_at timestamp with time zone NOT NULL DEFAULT now(),
  activated_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(business_id, email)
);

-- Enable RLS
ALTER TABLE public.business_staff ENABLE ROW LEVEL SECURITY;

-- Business owners can manage their staff
CREATE POLICY "Business owners can manage their staff"
ON public.business_staff
FOR ALL
USING (business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid()));

-- Staff can view their own record
CREATE POLICY "Staff can view their own record"
ON public.business_staff
FOR SELECT
USING (auth.uid() = user_id);

-- Public can view by invite token (for accepting invites)
CREATE POLICY "Anyone can view by invite token"
ON public.business_staff
FOR SELECT
USING (status = 'invited');

-- Create function to enforce 10 staff limit
CREATE OR REPLACE FUNCTION public.enforce_staff_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  staff_count integer;
BEGIN
  SELECT COUNT(*) INTO staff_count
  FROM public.business_staff
  WHERE business_id = NEW.business_id
  AND status != 'removed';
  
  IF staff_count >= 10 THEN
    RAISE EXCEPTION 'Maximum of 10 staff members per business';
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_staff_limit_trigger
BEFORE INSERT ON public.business_staff
FOR EACH ROW
EXECUTE FUNCTION public.enforce_staff_limit();

-- Function to check if user is staff for a business
CREATE OR REPLACE FUNCTION public.is_business_staff(p_user_id uuid, p_business_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.business_staff
    WHERE user_id = p_user_id
    AND business_id = p_business_id
    AND status = 'active'
  )
$$;

-- Function to get staff's business id
CREATE OR REPLACE FUNCTION public.get_staff_business_id(p_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT business_id FROM public.business_staff
  WHERE user_id = p_user_id
  AND status = 'active'
  LIMIT 1
$$;
