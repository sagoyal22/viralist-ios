-- Helper: platform admin check
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid() AND role IN ('developer','moderator')
  ) OR COALESCE((auth.jwt() ->> 'email') = 'viralist.llc@gmail.com', false);
$$;

-- Ambassadors
CREATE TABLE public.ambassadors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  clicks integer NOT NULL DEFAULT 0,
  deactivated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ambassadors TO anon;
GRANT SELECT ON public.ambassadors TO authenticated;
GRANT ALL ON public.ambassadors TO service_role;

ALTER TABLE public.ambassadors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ambassadors can view their own record"
  ON public.ambassadors FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_platform_admin());

CREATE POLICY "Admins manage ambassadors"
  ON public.ambassadors FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

-- Referrals
CREATE TABLE public.ambassador_referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  referred_user_id uuid NOT NULL UNIQUE,
  referred_at timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_ambassador_referrals_ambassador ON public.ambassador_referrals(ambassador_id);

GRANT SELECT ON public.ambassador_referrals TO authenticated;
GRANT ALL ON public.ambassador_referrals TO service_role;

ALTER TABLE public.ambassador_referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ambassadors view own referrals"
  ON public.ambassador_referrals FOR SELECT TO authenticated
  USING (
    public.is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.ambassadors a
      WHERE a.id = ambassador_referrals.ambassador_id AND a.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins manage referrals"
  ON public.ambassador_referrals FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER update_ambassadors_updated_at
BEFORE UPDATE ON public.ambassadors
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Code generator
CREATE OR REPLACE FUNCTION public.generate_ambassador_code()
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_code text; i integer := 0;
BEGIN
  LOOP
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    IF NOT EXISTS (SELECT 1 FROM public.ambassadors WHERE code = v_code) THEN EXIT; END IF;
    i := i + 1;
    IF i > 100 THEN RAISE EXCEPTION 'Unable to generate unique ambassador code'; END IF;
  END LOOP;
  RETURN v_code;
END; $$;

-- Admin: add ambassador by existing user's email
CREATE OR REPLACE FUNCTION public.admin_add_ambassador(p_email text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE v_user_id uuid; v_existing public.ambassadors%ROWTYPE; v_code text; v_id uuid;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;

  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(trim(p_email)) LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No Viralist account found with that email');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.influencers WHERE user_id = v_user_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'That account is not an influencer profile');
  END IF;

  SELECT * INTO v_existing FROM public.ambassadors WHERE user_id = v_user_id;
  IF FOUND THEN
    UPDATE public.ambassadors
      SET is_active = true, deactivated_at = NULL, updated_at = now()
      WHERE id = v_existing.id;
    RETURN jsonb_build_object('success', true, 'ambassador_id', v_existing.id, 'code', v_existing.code, 'reactivated', true);
  END IF;

  v_code := public.generate_ambassador_code();
  INSERT INTO public.ambassadors (user_id, code) VALUES (v_user_id, v_code) RETURNING id INTO v_id;
  RETURN jsonb_build_object('success', true, 'ambassador_id', v_id, 'code', v_code, 'reactivated', false);
END; $$;

CREATE OR REPLACE FUNCTION public.admin_set_ambassador_active(p_ambassador_id uuid, p_active boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized');
  END IF;
  UPDATE public.ambassadors
    SET is_active = p_active,
        deactivated_at = CASE WHEN p_active THEN NULL ELSE now() END,
        updated_at = now()
  WHERE id = p_ambassador_id;
  RETURN jsonb_build_object('success', FOUND);
END; $$;

-- Click tracking (anonymous)
CREATE OR REPLACE FUNCTION public.track_ambassador_click(p_code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.ambassadors SET clicks = clicks + 1
  WHERE upper(code) = upper(trim(p_code)) AND is_active = true;
  RETURN FOUND;
END; $$;

-- Claim referral for the currently signed-in user
CREATE OR REPLACE FUNCTION public.claim_ambassador_referral(p_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_amb public.ambassadors%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;

  SELECT * INTO v_amb FROM public.ambassadors WHERE upper(code) = upper(trim(p_code));
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid referral code');
  END IF;

  IF v_amb.user_id = v_uid THEN
    RETURN jsonb_build_object('success', false, 'error', 'Self-referral not allowed');
  END IF;

  IF EXISTS (SELECT 1 FROM public.ambassador_referrals WHERE referred_user_id = v_uid) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Already attributed');
  END IF;

  INSERT INTO public.ambassador_referrals (ambassador_id, referred_user_id)
  VALUES (v_amb.id, v_uid)
  ON CONFLICT (referred_user_id) DO NOTHING;

  -- Backfill activation if the user already has an approved submission
  UPDATE public.ambassador_referrals r
    SET activated_at = COALESCE(r.activated_at, (
      SELECT min(ts.reviewed_at) FROM public.task_submissions ts
      WHERE ts.influencer_id = v_uid AND ts.status = 'approved'
    ))
  WHERE r.referred_user_id = v_uid;

  RETURN jsonb_build_object('success', true, 'ambassador_id', v_amb.id);
END; $$;

-- Auto-activate on approved submission
CREATE OR REPLACE FUNCTION public.activate_ambassador_referral_on_approval()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status <> 'approved') THEN
    UPDATE public.ambassador_referrals
      SET activated_at = COALESCE(activated_at, COALESCE(NEW.reviewed_at, now()))
    WHERE referred_user_id = NEW.influencer_id AND activated_at IS NULL;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_activate_ambassador_referral
AFTER UPDATE ON public.task_submissions
FOR EACH ROW EXECUTE FUNCTION public.activate_ambassador_referral_on_approval();

-- Ambassador's own referral list (with usernames)
CREATE OR REPLACE FUNCTION public.get_my_ambassador_referrals()
RETURNS TABLE (
  referred_user_id uuid,
  username text,
  full_name text,
  instagram_handle text,
  referred_at timestamptz,
  activated_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.referred_user_id,
         COALESCE(i.viral_username, i.username, 'Creator'),
         i.full_name,
         i.instagram_handle,
         r.referred_at,
         r.activated_at
  FROM public.ambassador_referrals r
  JOIN public.ambassadors a ON a.id = r.ambassador_id
  LEFT JOIN public.influencers i ON i.user_id = r.referred_user_id
  WHERE a.user_id = auth.uid()
  ORDER BY r.referred_at DESC;
$$;

-- Admin listing of ambassadors with stats
CREATE OR REPLACE FUNCTION public.admin_list_ambassadors()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  code text,
  is_active boolean,
  clicks integer,
  created_at timestamptz,
  deactivated_at timestamptz,
  full_name text,
  email text,
  username text,
  signups bigint,
  activated bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, a.user_id, a.code, a.is_active, a.clicks, a.created_at, a.deactivated_at,
         i.full_name, i.email,
         COALESCE(i.viral_username, i.username),
         (SELECT count(*) FROM public.ambassador_referrals r WHERE r.ambassador_id = a.id),
         (SELECT count(*) FROM public.ambassador_referrals r WHERE r.ambassador_id = a.id AND r.activated_at IS NOT NULL)
  FROM public.ambassadors a
  LEFT JOIN public.influencers i ON i.user_id = a.user_id
  WHERE public.is_platform_admin()
  ORDER BY a.created_at DESC;
$$;

-- Admin: referrals of one ambassador
CREATE OR REPLACE FUNCTION public.admin_get_ambassador_referrals(p_ambassador_id uuid)
RETURNS TABLE (
  referred_user_id uuid,
  username text,
  full_name text,
  email text,
  is_banned boolean,
  referred_at timestamptz,
  activated_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.referred_user_id,
         COALESCE(i.viral_username, i.username, 'Creator'),
         i.full_name, i.email, COALESCE(i.is_banned, false),
         r.referred_at, r.activated_at
  FROM public.ambassador_referrals r
  LEFT JOIN public.influencers i ON i.user_id = r.referred_user_id
  WHERE r.ambassador_id = p_ambassador_id AND public.is_platform_admin()
  ORDER BY r.referred_at DESC;
$$;