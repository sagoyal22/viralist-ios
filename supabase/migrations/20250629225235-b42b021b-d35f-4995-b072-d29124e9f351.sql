
-- First create all the enum types that are missing
CREATE TYPE public.platform_type AS ENUM ('instagram', 'tiktok', 'youtube', 'twitter', 'facebook');

CREATE TYPE public.industry_type AS ENUM (
  'restaurant', 'retail', 'fitness', 'beauty', 'entertainment', 
  'healthcare', 'education', 'technology', 'other'
);

CREATE TYPE public.task_status AS ENUM ('live', 'paused', 'completed', 'deleted');

CREATE TYPE public.submission_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE public.admin_role AS ENUM ('viewer', 'moderator', 'developer');

CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE public.post_status AS ENUM ('healthy', 'tag_missing', 'deleted', 'expired');

-- Now create all the tables with the proper enum references
CREATE TABLE public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  business_name TEXT NOT NULL,
  industry industry_type NOT NULL,
  logo_url TEXT,
  menu_url TEXT,
  location TEXT NOT NULL,
  description TEXT,
  social_links JSONB DEFAULT '{}',
  qr_code_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_active BOOLEAN DEFAULT true,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  reward DECIMAL(10,2) NOT NULL,
  platform platform_type NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  is_repeatable BOOLEAN DEFAULT false,
  status task_status DEFAULT 'live',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.influencers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  username TEXT NOT NULL UNIQUE,
  follower_count INTEGER DEFAULT 0,
  platform platform_type NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  is_banned BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT now(),
  verification_status verification_status DEFAULT 'pending',
  email TEXT,
  full_name TEXT,
  instagram_handle TEXT,
  tiktok_handle TEXT,
  engagement_rate DECIMAL(5,2),
  follows_viralist BOOLEAN DEFAULT false,
  terms_accepted BOOLEAN DEFAULT false,
  pending_reason TEXT
);

CREATE TABLE public.task_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  influencer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  proof_url TEXT,
  reward_photo_url TEXT,
  tips_comments TEXT,
  status submission_status DEFAULT 'pending',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id)
);

CREATE TABLE public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role admin_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.business_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  month_year TEXT NOT NULL,
  qr_scans INTEGER DEFAULT 0,
  page_views INTEGER DEFAULT 0,
  tasks_completed INTEGER DEFAULT 0,
  followers_gained INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(business_id, month_year)
);

CREATE TABLE public.admin_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.qr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  scanned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  scanned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ip_address INET,
  user_agent TEXT,
  converted_to_signup BOOLEAN DEFAULT false
);

CREATE TABLE public.post_monitoring (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES public.task_submissions(id) ON DELETE CASCADE NOT NULL,
  post_url TEXT NOT NULL,
  platform platform_type NOT NULL,
  status post_status DEFAULT 'healthy',
  last_checked TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '24 hours'),
  warning_sent BOOLEAN DEFAULT false
);

CREATE TABLE public.user_warnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  warning_type TEXT NOT NULL,
  reason TEXT,
  post_monitoring_id UUID REFERENCES public.post_monitoring(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.verification_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  instagram_handle TEXT,
  tiktok_handle TEXT,
  follower_count INTEGER,
  engagement_rate DECIMAL(5,2),
  follows_viralist BOOLEAN DEFAULT false,
  status verification_status DEFAULT 'pending',
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
