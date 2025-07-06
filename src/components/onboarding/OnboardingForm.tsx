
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
import ImageUpload from '@/components/ImageUpload';

export const OnboardingForm = () => {
  const { user, signOut } = useAuth();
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
    termsAccepted: false,
    profileImageUrl: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "Please sign in to continue.",
        variant: "destructive"
      });
      return;
    }
    
    // Prevent admin from creating influencer profile
    if (user?.email === 'viralist.llc@gmail.com') {
      console.error('Admin user attempting to create influencer profile');
      toast({
        title: "Access Denied",
        description: "Admin users cannot create influencer profiles.",
        variant: "destructive"
      });
      navigate('/admin/dashboard');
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

    if (!formData.instagramHandle.trim() && !formData.tiktokHandle.trim()) {
      toast({
        title: "Social Media Handle Required",
        description: "Please provide at least one social media handle for verification.",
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
      
      // Create user account entry first
      const { data: userAccount, error: userAccountError } = await supabase
        .from('user_accounts')
        .insert({
          user_id: user.id,
          email: formData.email,
          instagram_handle: formData.instagramHandle || null,
          tiktok_handle: formData.tiktokHandle || null
        })
        .select()
        .single();

      if (userAccountError) throw userAccountError;

      // All users start as pending for manual verification
      const verificationStatus = 'pending';
      const pendingReason = "Your application is under review. Please follow @viraalist on Instagram and ensure you have at least 100 followers. We'll verify your account manually and notify you once approved.";
      
      // Create influencer profile linked to user account
      const { error: influencerError } = await supabase
        .from('influencers')
        .insert({
          user_id: user.id,
          user_account_id: userAccount.id,
          username: formData.instagramHandle || formData.tiktokHandle || formData.fullName,
          full_name: formData.fullName,
          email: formData.email,
          follower_count: followerCount,
          platform: formData.primaryPlatform as any,
          terms_accepted: formData.termsAccepted,
          verification_status: verificationStatus,
          is_verified: false,
          pending_reason: pendingReason,
          follows_viralist: false, // Will be verified manually
          viral_username: viralUsername,
          profile_image_url: formData.profileImageUrl
        });

      if (influencerError) throw influencerError;

      // Always add to admin verification queue - this is critical for admin visibility
      const { error: adminQueueError } = await supabase
        .from('admin_verification_queue')
        .insert({
          user_id: user.id,
          instagram_handle: formData.instagramHandle || null,
          follower_count: followerCount,
          status: 'pending'
        });

      if (adminQueueError) {
        console.error('Critical: Failed to add to admin queue:', adminQueueError);
        // Don't fail the entire process, but log the error
      }

      // Also add to regular verification queue for backward compatibility
      const { error: regularQueueError } = await supabase
        .from('verification_queue')
        .insert({
          user_id: user.id,
          instagram_handle: formData.instagramHandle || null,
          tiktok_handle: formData.tiktokHandle || null,
          follower_count: followerCount,
          follows_viralist: false,
          status: 'pending'
        });

      if (regularQueueError) {
        console.error('Regular queue error (non-blocking):', regularQueueError);
      }

      toast({
        title: "Application Submitted",
        description: "Your application is under review. You'll be logged out and can log back in once verified.",
      });
      
      // Navigate to pending verification page instead of signing out
      navigate('/pending-verification');

    } catch (error: any) {
      console.error('Onboarding error:', error);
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
      <ImageUpload
        onImageUpload={(url) => updateFormData({ profileImageUrl: url })}
        currentImage={formData.profileImageUrl}
        bucketName="profile-images"
        label="Profile Picture"
        className="mb-4"
      />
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
