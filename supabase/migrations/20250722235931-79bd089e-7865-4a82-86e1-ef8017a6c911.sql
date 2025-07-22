-- Check if triggers exist and recreate them if needed
DO $$
BEGIN
    -- Drop existing triggers if they exist
    DROP TRIGGER IF EXISTS on_influencer_verification_update ON public.influencers;
    DROP TRIGGER IF EXISTS on_task_submission_update ON public.task_submissions;
    
    -- Recreate the triggers
    CREATE TRIGGER on_influencer_verification_update
      AFTER UPDATE ON public.influencers
      FOR EACH ROW
      EXECUTE FUNCTION public.notify_influencer_verification_update();

    CREATE TRIGGER on_task_submission_update
      AFTER UPDATE ON public.task_submissions
      FOR EACH ROW
      EXECUTE FUNCTION public.notify_task_submission_update();
      
    RAISE NOTICE 'Triggers recreated successfully';
END $$;