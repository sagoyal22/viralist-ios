
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { OnboardingFormData } from '@/types/onboarding';
import { PersonalInfoSection } from './PersonalInfoSection';
import { PlatformSection } from './PlatformSection';
import { SocialHandlesSection } from './SocialHandlesSection';
import { FollowerCountSection } from './FollowerCountSection';
import { VerificationAlert } from './VerificationAlert';
import { TermsCheckbox } from './TermsCheckbox';
import { SubmitButton } from './SubmitButton';
import { track, endTiming } from '@/lib/analytics';

export const OnboardingForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<OnboardingFormData>({
    fullName: '',
    email: user?.email || '',
    instagramHandle: '',
    tiktokHandle: '',
    followerCount: '',
    primaryPlatform: 'instagram',
    termsAccepted: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== ONBOARDING FORM SUBMISSION START ===');
    console.log('Current user:', user);
    console.log('Form data:', formData);
    
    if (!user || !user.id) {
      console.error('User or user ID is missing');
      toast({
        title: "Auth Error",
        description: "User session invalid. Please re-login.",
        variant: "destructive"
      });
      return;
    }
    
    if (!formData.termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to continue.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.instagramHandle.trim()) {
      toast({
        title: "Instagram Handle Required",
        description: "Please provide your Instagram handle for verification.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const followerCount = parseInt(formData.followerCount) || 0;
      
      console.log('Starting onboarding process for user:', user.id);
      console.log('User email:', user.email);
      
      // Generate viral username
      const { data: viralUsername, error: usernameError } = await supabase
        .rpc('generate_viral_username');

      if (usernameError) {
        console.error('Username generation error:', usernameError);
        throw usernameError;
      }
      
      console.log('Generated viral username:', viralUsername);
      
      // Always set to pending for manual verification
      const pendingReason = "Your application is under review. Please follow @viralist.live on Instagram and ensure you have at least 100 followers. We'll verify your account manually and notify you once approved.";
      
      // First, check if influencer already exists
      console.log('Checking for existing influencer...');
      const { data: existingInfluencer } = await supabase
        .from('influencers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      console.log('Existing influencer found:', existingInfluencer);

      if (existingInfluencer) {
        console.log('Influencer profile already exists, updating...');
        // Update existing profile
        const { error: updateError } = await supabase
          .from('influencers')
          .update({
            username: formData.instagramHandle || formData.tiktokHandle || formData.fullName,
            full_name: formData.fullName,
            email: formData.email,
            instagram_handle: formData.instagramHandle,
            tiktok_handle: formData.tiktokHandle,
            follower_count: followerCount,
            platform: formData.primaryPlatform as any,
            terms_accepted: formData.termsAccepted,
            verification_status: 'pending',
            is_verified: false,
            pending_reason: pendingReason,
            follows_viralist: false
          })
          .eq('user_id', user.id);

        if (updateError) {
          console.error('Influencer update error:', updateError);
          throw updateError;
        }
        console.log('Influencer profile updated successfully');
      } else {
        console.log('Creating new influencer profile...');
        // Create new influencer profile
        const { data: influencerData, error: influencerError } = await supabase
          .from('influencers')
          .insert({
            user_id: user.id,
            username: formData.instagramHandle || formData.tiktokHandle || formData.fullName,
            full_name: formData.fullName,
            email: formData.email,
            instagram_handle: formData.instagramHandle,
            tiktok_handle: formData.tiktokHandle,
            follower_count: followerCount,
            platform: formData.primaryPlatform as any,
            terms_accepted: formData.termsAccepted,
            verification_status: 'pending',
            is_verified: false,
            pending_reason: pendingReason,
            follows_viralist: false,
            viral_username: viralUsername
          })
          .select()
          .single();

        if (influencerError) {
          console.error('Influencer creation error:', influencerError);
          throw influencerError;
        }

        console.log('Influencer profile created successfully:', influencerData);
      }

      // CRITICAL: Always ensure admin queue entry exists
      console.log('=== ADMIN QUEUE MANAGEMENT START ===');
      
      // Check if admin queue entry already exists for this user
      console.log('Checking for existing admin queue entry...');
      const { data: existingAdminQueue, error: checkError } = await supabase
        .from('admin_verification_queue')
        .select('id, status')
        .eq('user_id', user.id)
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Error checking admin queue:', checkError);
        throw checkError;
      }

      console.log('Existing admin queue entry:', existingAdminQueue);

      if (existingAdminQueue) {
        console.log('Admin queue entry already exists, updating status to pending...');
        // Update existing admin queue entry
        const { data: updatedQueue, error: updateAdminError } = await supabase
          .from('admin_verification_queue')
          .update({
            instagram_handle: formData.instagramHandle,
            follower_count: followerCount,
            status: 'pending',
            notes: null,
            reviewed_at: null,
            reviewed_by: null
          })
          .eq('user_id', user.id)
          .select();

        if (updateAdminError) {
          console.error('CRITICAL: Failed to update admin queue:', updateAdminError);
          console.error('Admin queue update error details:', JSON.stringify(updateAdminError, null, 2));
          throw updateAdminError;
        }
        console.log('Admin queue entry updated successfully:', updatedQueue);
      } else {
        console.log('Creating new admin verification queue entry...');
        // Create new admin queue entry with detailed logging
        const adminQueueData = {
          user_id: user.id,
          instagram_handle: formData.instagramHandle,
          follower_count: followerCount,
          status: 'pending' as const
        };
        
        console.log('Admin queue data to insert:', adminQueueData);
        
        const { data: adminQueueResult, error: adminQueueError } = await supabase
          .from('admin_verification_queue')
          .insert(adminQueueData)
          .select()
          .single();

        if (adminQueueError) {
          console.error('CRITICAL: Failed to add to admin queue:', adminQueueError);
          console.error('Admin queue error details:', JSON.stringify(adminQueueError, null, 2));
          console.error('User ID being inserted:', user.id);
          console.error('Instagram handle being inserted:', formData.instagramHandle);
          throw adminQueueError;
        }

        console.log('Successfully added to admin verification queue:', adminQueueResult);
      }

      console.log('=== ADMIN QUEUE MANAGEMENT COMPLETE ===');

      // Also add/update regular verification queue for backward compatibility
      console.log('Managing regular verification queue...');
      const { data: existingRegularQueue } = await supabase
        .from('verification_queue')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      console.log('Existing regular queue entry:', existingRegularQueue);

      if (!existingRegularQueue) {
        console.log('Adding to regular verification queue...');
        const { data: regularQueueData, error: regularQueueError } = await supabase
          .from('verification_queue')
          .insert({
            user_id: user.id,
            instagram_handle: formData.instagramHandle,
            follower_count: followerCount,
            follows_viralist: false,
            status: 'pending'
          })
          .select();

        if (regularQueueError) {
          console.error('Regular queue error (non-blocking):', regularQueueError);
        } else {
          console.log('Regular queue entry created:', regularQueueData);
        }
      }

      console.log('=== ONBOARDING COMPLETED SUCCESSFULLY ===');
      console.log('User should now appear in admin verification queue with status: pending');

      toast({
        title: "Application Submitted",
        description: "Your application is under review. Please follow @viralist.live on Instagram. We'll notify you once your account is verified.",
      });
      track('profile_completed', {
        platform: formData.primaryPlatform,
        follower_count: followerCount,
        has_instagram: !!formData.instagramHandle,
        has_tiktok: !!formData.tiktokHandle,
      });
      // End funnel timer: signup_started → profile_completed. Fall back to auth creation time
      // so the KPI still fires if the user completed onboarding in a later browser session.
      endTiming('signup_funnel', 'time_signup_to_profile_completed', {
        platform: formData.primaryPlatform,
      }, user.created_at);
      
      navigate('/verification');

    } catch (error: any) {
      console.error('=== ONBOARDING ERROR ===');
      console.error('Onboarding error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      toast({
        title: "Error",
        description: error.message || "Failed to submit application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (updates: Partial<OnboardingFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PersonalInfoSection formData={formData} updateFormData={updateFormData} />
      <PlatformSection formData={formData} updateFormData={updateFormData} />
      <SocialHandlesSection formData={formData} updateFormData={updateFormData} />
      <FollowerCountSection formData={formData} updateFormData={updateFormData} />
      <VerificationAlert />
      <TermsCheckbox formData={formData} updateFormData={updateFormData} />
      <SubmitButton loading={loading} />
    </form>
  );
};
