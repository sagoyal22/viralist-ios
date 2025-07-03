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
      
      // Generate viral username
      const { data: viralUsername, error: usernameError } = await supabase
        .rpc('generate_viral_username');

      if (usernameError) throw usernameError;
      
      // All users start as pending for manual verification
      const verificationStatus = 'pending';
      const pendingReason = "Your application is under review. Please follow @viraalist on Instagram and ensure you have at least 100 followers. We'll verify your account manually and notify you once approved.";
      
      // Create influencer profile - all users are pending by default
      const { error: influencerError } = await supabase
        .from('influencers')
        .insert({
          user_id: user!.id,
          username: formData.instagramHandle || formData.tiktokHandle || formData.fullName,
          full_name: formData.fullName,
          email: formData.email,
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle,
          follower_count: followerCount,
          platform: formData.primaryPlatform as any,
          terms_accepted: formData.termsAccepted,
          verification_status: verificationStatus,
          is_verified: false,
          pending_reason: pendingReason,
          follows_viralist: false, // Will be verified manually
          viral_username: viralUsername
        });

      if (influencerError) throw influencerError;

      // Add to admin verification queue for manual review
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .insert({
          user_id: user!.id,
          instagram_handle: formData.instagramHandle,
          follower_count: followerCount,
          status: 'pending'
        });

      if (queueError) {
        console.error('Queue error (non-blocking):', queueError);
        // Don't fail the process if queue insertion fails
      }

      // Always add to regular verification queue as well for backward compatibility
      await supabase
        .from('verification_queue')
        .insert({
          user_id: user!.id,
          instagram_handle: formData.instagramHandle,
          follower_count: followerCount,
          follows_viralist: false,
          status: 'pending'
        });

      // Try automatic Instagram verification
      try {
        const { data, error } = await supabase.functions.invoke('verify-instagram-follower', {
          body: {
            userId: user!.id,
            instagramHandle: formData.instagramHandle
          }
        });

        if (data?.autoApproved) {
          toast({
            title: "Account Verified!",
            description: "Your account has been automatically verified because you follow @viraalist!",
          });
          navigate('/businesses');
          return;
        }
      } catch (verificationError) {
        console.error('Auto-verification failed:', verificationError);
        // Continue with manual verification process
      }

      toast({
        title: "Application Submitted",
        description: "Your application is under review. Please follow @viraalist on Instagram. We'll notify you once your account is verified.",
      });
      
      navigate('/verification');

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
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
