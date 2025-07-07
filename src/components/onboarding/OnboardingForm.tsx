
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
    
    // Validate required fields
    if (!formData.fullName.trim()) {
      toast({
        title: "Full Name Required",
        description: "Please provide your full name.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.instagramHandle.trim()) {
      toast({
        title: "Instagram Handle Required",
        description: "Please provide your Instagram handle.",
        variant: "destructive"
      });
      return;
    }

    const followerCount = parseInt(formData.followerCount) || 0;
    if (followerCount < 100) {
      toast({
        title: "Minimum Followers Required",
        description: "You need at least 100 followers to apply.",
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

    setLoading(true);

    try {
      console.log('Starting influencer onboarding for user:', user.id);
      console.log('Form data:', {
        fullName: formData.fullName,
        email: formData.email,
        instagramHandle: formData.instagramHandle,
        followerCount: followerCount
      });
      
      // Generate viral username
      const { data: viralUsername, error: usernameError } = await supabase
        .rpc('generate_viral_username');

      if (usernameError) {
        console.error('Error generating viral username:', usernameError);
        throw usernameError;
      }

      console.log('Generated viral username:', viralUsername);
      
      // Create user account entry first (this is critical for admin panel display)
      const { data: userAccount, error: userAccountError } = await supabase
        .from('user_accounts')
        .insert({
          user_id: user.id,
          email: formData.email,
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle || null
        })
        .select()
        .single();

      if (userAccountError) {
        console.error('CRITICAL: Failed to create user account:', userAccountError);
        throw new Error(`Failed to create user account: ${userAccountError.message}`);
      }

      console.log('Successfully created user account:', userAccount);

      // Create influencer profile - NEVER auto-approve, always set to pending
      const { data: influencerProfile, error: influencerError } = await supabase
        .from('influencers')
        .insert({
          user_id: user.id,
          user_account_id: userAccount.id,
          username: formData.instagramHandle,
          full_name: formData.fullName,
          email: formData.email,
          follower_count: followerCount,
          platform: formData.primaryPlatform as any,
          terms_accepted: formData.termsAccepted,
          verification_status: 'pending', // Always pending - never auto-approve
          is_verified: false, // Always false initially
          pending_reason: "Application submitted and awaiting manual admin review.",
          follows_viralist: false, // Will be verified manually by admin
          viral_username: viralUsername,
          profile_image_url: formData.profileImageUrl,
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle || null
        })
        .select()
        .single();

      if (influencerError) {
        console.error('CRITICAL: Failed to create influencer profile:', influencerError);
        // If influencer creation fails, clean up user account
        await supabase.from('user_accounts').delete().eq('id', userAccount.id);
        throw new Error(`Failed to create influencer profile: ${influencerError.message}`);
      }

      console.log('Successfully created influencer profile:', influencerProfile);

      // Add to admin verification queue - this is critical for admin visibility
      console.log('Adding to admin verification queue...');
      const { data: queueData, error: adminQueueError } = await supabase
        .from('admin_verification_queue')
        .insert({
          user_id: user.id,
          instagram_handle: formData.instagramHandle,
          follower_count: followerCount,
          status: 'pending'
        })
        .select()
        .single();

      if (adminQueueError) {
        console.error('CRITICAL: Failed to add to admin queue:', adminQueueError);
        console.error('This means admin will NOT see this user for approval!');
        // This is critical - if we can't add to admin queue, we should fail the process
        throw new Error('Failed to submit for admin review. Please try again.');
      }

      console.log('Successfully added to admin verification queue:', queueData);

      // Final verification - let's check what we actually inserted
      const { data: verificationCheck } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('Verification check - queue entry exists:', verificationCheck);

      const { data: influencerCheck } = await supabase
        .from('influencers')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('Verification check - influencer entry exists:', influencerCheck);

      const { data: userAccountCheck } = await supabase
        .from('user_accounts')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('Verification check - user account entry exists:', userAccountCheck);

      toast({
        title: "Application Submitted Successfully",
        description: "Your profile has been created and is awaiting admin approval. You'll be notified once verified.",
      });
      
      // Navigate to pending verification page
      navigate('/pending-verification');

    } catch (error: any) {
      console.error('Onboarding error:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to submit application. Please try again.',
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
