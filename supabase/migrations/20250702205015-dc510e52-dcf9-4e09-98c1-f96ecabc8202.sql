
-- Update influencers table to add viral_username field
ALTER TABLE public.influencers 
ADD COLUMN viral_username TEXT UNIQUE;

-- Create index for faster lookups
CREATE INDEX idx_influencers_viral_username ON public.influencers(viral_username);

-- Create function to generate unique viral username
CREATE OR REPLACE FUNCTION public.generate_viral_username()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    new_username TEXT;
    counter INTEGER := 1;
    base_name TEXT;
BEGIN
    -- Generate base name from random words/patterns
    base_name := 'viral' || floor(random() * 9999 + 1000)::text;
    new_username := base_name;
    
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM public.influencers WHERE viral_username = new_username) LOOP
        new_username := base_name || '_' || counter;
        counter := counter + 1;
    END LOOP;
    
    RETURN new_username;
END;
$$;

-- Enable RLS on influencers table
ALTER TABLE public.influencers ENABLE ROW LEVEL SECURITY;

-- Create policies for influencer access
CREATE POLICY "Users can view their own influencer profile" 
  ON public.influencers 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Create policies for task submissions
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own submissions" 
  ON public.task_submissions 
  FOR ALL 
  USING (auth.uid() = influencer_id);

-- Create policies for tasks (public read for active tasks)
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view live tasks" 
  ON public.tasks 
  FOR SELECT 
  USING (status = 'live');

-- Create policies for businesses (public read for active businesses)
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active businesses" 
  ON public.businesses 
  FOR SELECT 
  USING (is_active = true);
