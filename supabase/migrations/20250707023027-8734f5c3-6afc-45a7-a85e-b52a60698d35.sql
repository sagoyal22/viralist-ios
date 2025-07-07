
-- Add foreign key constraints to establish relationships between tables
-- This will allow Supabase to understand how to join the tables

-- Add foreign key from admin_verification_queue to auth.users
ALTER TABLE public.admin_verification_queue 
ADD CONSTRAINT admin_verification_queue_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add foreign key from admin_verification_queue to auth.users for reviewed_by
ALTER TABLE public.admin_verification_queue 
ADD CONSTRAINT admin_verification_queue_reviewed_by_fkey 
FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Add foreign key from influencers to user_accounts
ALTER TABLE public.influencers 
ADD CONSTRAINT influencers_user_account_id_fkey 
FOREIGN KEY (user_account_id) REFERENCES public.user_accounts(id) ON DELETE SET NULL;

-- Add foreign key from influencers to auth.users
ALTER TABLE public.influencers 
ADD CONSTRAINT influencers_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add foreign key from user_accounts to auth.users
ALTER TABLE public.user_accounts 
ADD CONSTRAINT user_accounts_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
