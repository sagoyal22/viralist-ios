
-- Add analytics fields to post_monitoring table
ALTER TABLE public.post_monitoring 
ADD COLUMN like_count INTEGER DEFAULT 0,
ADD COLUMN comment_count INTEGER DEFAULT 0,
ADD COLUMN proof_screenshot_url TEXT,
ADD COLUMN manual_entry_required BOOLEAN DEFAULT false,
ADD COLUMN manual_entry_completed BOOLEAN DEFAULT false,
ADD COLUMN final_update_completed BOOLEAN DEFAULT false,
ADD COLUMN account_is_private BOOLEAN DEFAULT false;

-- Add indexes for better performance
CREATE INDEX idx_post_monitoring_final_update ON public.post_monitoring(final_update_completed, expires_at);
CREATE INDEX idx_post_monitoring_manual_entry ON public.post_monitoring(manual_entry_required, manual_entry_completed);

-- Update business_analytics table to include post engagement metrics
ALTER TABLE public.business_analytics 
ADD COLUMN total_likes INTEGER DEFAULT 0,
ADD COLUMN total_comments INTEGER DEFAULT 0,
ADD COLUMN total_submissions INTEGER DEFAULT 0,
ADD COLUMN avg_likes_per_post NUMERIC(10,2) DEFAULT 0,
ADD COLUMN avg_comments_per_post NUMERIC(10,2) DEFAULT 0;

-- Create a function to update business analytics monthly
CREATE OR REPLACE FUNCTION public.update_business_analytics_monthly()
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    business_record RECORD;
    current_month TEXT;
    total_likes_count INTEGER;
    total_comments_count INTEGER;
    total_submissions_count INTEGER;
BEGIN
    current_month := to_char(CURRENT_DATE, 'YYYY-MM');
    
    -- Loop through all businesses
    FOR business_record IN SELECT id FROM public.businesses LOOP
        -- Calculate metrics for this business for current month
        SELECT 
            COALESCE(SUM(pm.like_count), 0),
            COALESCE(SUM(pm.comment_count), 0),
            COUNT(*)
        INTO 
            total_likes_count,
            total_comments_count, 
            total_submissions_count
        FROM public.post_monitoring pm
        JOIN public.task_submissions ts ON pm.submission_id = ts.id
        JOIN public.tasks t ON ts.task_id = t.id
        WHERE t.business_id = business_record.id
        AND DATE_TRUNC('month', pm.created_at) = DATE_TRUNC('month', CURRENT_DATE);
        
        -- Insert or update business analytics
        INSERT INTO public.business_analytics (
            business_id, 
            month_year, 
            total_likes, 
            total_comments, 
            total_submissions,
            avg_likes_per_post,
            avg_comments_per_post
        ) VALUES (
            business_record.id,
            current_month,
            total_likes_count,
            total_comments_count,
            total_submissions_count,
            CASE WHEN total_submissions_count > 0 THEN total_likes_count::NUMERIC / total_submissions_count ELSE 0 END,
            CASE WHEN total_submissions_count > 0 THEN total_comments_count::NUMERIC / total_submissions_count ELSE 0 END
        )
        ON CONFLICT (business_id, month_year) 
        DO UPDATE SET
            total_likes = EXCLUDED.total_likes,
            total_comments = EXCLUDED.total_comments,
            total_submissions = EXCLUDED.total_submissions,
            avg_likes_per_post = EXCLUDED.avg_likes_per_post,
            avg_comments_per_post = EXCLUDED.avg_comments_per_post;
    END LOOP;
END;
$$;

-- Create table for storing manual analytics entries
CREATE TABLE public.manual_analytics_entries (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    post_monitoring_id UUID NOT NULL REFERENCES public.post_monitoring(id),
    user_id UUID NOT NULL,
    like_count INTEGER NOT NULL,
    comment_count INTEGER NOT NULL,
    proof_screenshot_url TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on manual analytics entries
ALTER TABLE public.manual_analytics_entries ENABLE ROW LEVEL SECURITY;

-- Create policy for manual analytics entries
CREATE POLICY "Users can manage their own manual analytics entries" 
  ON public.manual_analytics_entries 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Add unique constraint to ensure one manual entry per post monitoring
ALTER TABLE public.manual_analytics_entries 
ADD CONSTRAINT unique_manual_entry_per_post UNIQUE (post_monitoring_id);
