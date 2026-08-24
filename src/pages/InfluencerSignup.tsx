import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { track, endTiming } from '@/lib/analytics';
import { Camera } from 'lucide-react';

import {
  Camera as CapacitorCamera,
  CameraResultType,
  CameraSource
} from '@capacitor/camera';

const InfluencerSignup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [step, setStep] = useState(0);
  const totalSteps = 7;
  
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  
  const [formData, setFormData] = useState({
    fullName: '',
    instagramHandle: '',
    tiktokHandle: '',
    followerCount: '',
    primaryPlatform: 'instagram',
    favoriteCategories: [] as string[],
  });
  // Pre-fill name from provider metadata (e.g. Google) when available
  useEffect(() => {
    const metaName =
      (user?.user_metadata as any)?.full_name || (user?.user_metadata as any)?.name;
    if (metaName) {
      setFormData(prev => (prev.fullName ? prev : { ...prev, fullName: metaName }));
    }
  }, [user]);


  useEffect(() => {
    let isMounted = true;

    const checkExistingProfile = async () => {
      if (!user) {
        if (isMounted) navigate('/auth?type=influencer');
        return;
      }

      // Check if influencer profile already exists
      const { data: influencerData } = await supabase
        .from('influencers')
        .select('id, verification_status')
        .eq('user_id', user.id)
        .maybeSingle();

      if (influencerData && isMounted) {
        // Influencer profile exists - check verification status
        if (influencerData.verification_status === 'approved') {
          navigate('/businesses');
        } else {
          navigate('/verification');
        }
      }
    };

    checkExistingProfile();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, primaryPlatform: value }));
  };

  const goBack = () => {
    if (step === 0) {
      navigate(-1);
      return;
    }
  
    setStep(prev => prev - 1);
  };
  
  const goNext = () => {
    if (step === 0 && !formData.fullName.trim()) {
      setError('Please enter your name.');
      return;
    }
  
    if (step === 1 && !formData.instagramHandle.trim()) {
      setError('Please enter your Instagram handle.');
      return;
    }
  
    if (step === 3) {
      const followerCount = parseInt(formData.followerCount) || 0;
  
      if (followerCount < 100) {
        setError('Please enter at least 100 followers.');
        return;
      }
    }
  
    setError('');
    setStep(prev => Math.min(prev + 1, totalSteps - 1));
  }; 

  const categories = [
    'Fitness & Nutrition',
    'Beauty & Wellness',
    'Foodie',
    'Fashion',
    'Education',
    'Outdoors',
    'Bars & Night Life',
    'Music & Arts',
  ];
  
  const toggleCategory = (category: string) => {
    setFormData(prev => {
      const alreadySelected = prev.favoriteCategories.includes(category);
  
      if (alreadySelected) {
        return {
          ...prev,
          favoriteCategories: prev.favoriteCategories.filter(
            item => item !== category
          ),
        };
      }
  
      if (prev.favoriteCategories.length >= 3) {
        return prev;
      }
  
      return {
        ...prev,
        favoriteCategories: [...prev.favoriteCategories, category],
      };
    });
  };

  const chooseProfilePhoto = async () => {
  try {
    const photo = await CapacitorCamera.getPhoto({
      quality: 80,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Prompt,
    });

    if (!photo.webPath) return;

    const response = await fetch(photo.webPath);
    const blob = await response.blob();

    const file = new File(
      [blob],
      `profile-${Date.now()}.${photo.format || 'jpeg'}`,
      { type: blob.type || 'image/jpeg' }
    );

    setProfileImage(file);
    setProfilePreview(photo.webPath);
    setError('');
  } catch (error: any) {
    const message = error?.message?.toLowerCase() || '';

    if (message.includes('cancel')) {
      return;
    }

    console.error('Profile photo error:', error);
    setError('Could not open camera or photo library.');
  }
};
  
  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const followerCount = parseInt(formData.followerCount) || 0;

      // Upload profile photo if user selected one
  let profileImageUrl: string | null = null;

  if (profileImage) {
    const fileExt = profileImage.name.split('.').pop() || 'jpg';
    const filePath = `${user!.id}/avatar-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, profileImage, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    profileImageUrl = publicUrlData.publicUrl;
  }
      
      // Generate viral username
      const { data: viralUsername, error: usernameError } = await supabase
        .rpc('generate_viral_username');

      if (usernameError) throw usernameError;
      
      // Create influencer profile
      const { error: influencerError } = await supabase
        .from('influencers')
        .insert({
          user_id: user!.id,
          username: formData.instagramHandle || formData.tiktokHandle || formData.fullName,
          full_name: formData.fullName,
          email: user!.email,
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle,
          follower_count: followerCount,
          platform: formData.primaryPlatform as any,
          favorite_categories: formData.favoriteCategories,
          profile_image_url: profileImageUrl,
          terms_accepted: true,
          verification_status: 'pending',
          is_verified: false,
          follows_viralist: false,
          viral_username: viralUsername

        });

      if (influencerError) throw influencerError;

     
      track('profile_completed', {
        platform: formData.primaryPlatform,
        follower_count: followerCount,
        has_instagram: !!formData.instagramHandle,
        has_tiktok: !!formData.tiktokHandle,
        source: 'influencer_signup',
      });
      endTiming('signup_funnel', 'time_signup_to_profile_completed', {
        platform: formData.primaryPlatform,
        source: 'influencer_signup',
      }, user!.created_at);
      
      navigate('/businesses');

    } catch (error: any) {
      console.error('Influencer signup error:', error);
      setError(error.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen w-full bg-white overflow-x-hidden">
      <div className="w-full max-w-md mx-auto px-6 pt-16 pb-10">
  
        {/* Back */}
        <button
          type="button"
          onClick={goBack}
          className="mb-8 text-gray-900 text-3xl leading-none"
          aria-label="Go back"
        >
          ‹
        </button>
  
        {/* Progress */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-gray-500">
              {step + 1} of {totalSteps}
            </span>
          </div>
  
          <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 transition-all duration-300"
              style={{
                width: `${((step + 1) / totalSteps) * 100}%`,
              }}
            />
          </div>
        </div>
  
        {/* STEP 1 */}
        {step === 0 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              What's your name?
            </h1>
  
            <p className="text-base text-gray-500 mb-10">
              This is how businesses will see you.
            </p>
  
            <Input
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your name"
              className="h-14 border-0 border-b border-gray-300 rounded-none px-0 text-base shadow-none focus-visible:ring-0"
            />
  
            {error && (
              <p className="mt-3 text-sm text-red-500">
                {error}
              </p>
            )}
  
            <Button
              type="button"
              onClick={goNext}
              className="w-full mt-14 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold"
            >
              Continue
            </Button>
          </div>
        )}
  
        {/* STEP 2 */}
        {step === 1 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              What's your Instagram?
            </h1>
  
            <p className="text-base text-gray-500 mb-10">
              Businesses can check out the content you create.
            </p>
  
            <Input
              name="instagramHandle"
              type="text"
              value={formData.instagramHandle}
              onChange={handleChange}
              placeholder="@username"
              className="h-14 border-0 border-b border-gray-300 rounded-none px-0 text-base shadow-none focus-visible:ring-0"
            />
  
            <p className="mt-4 text-sm text-gray-500 leading-relaxed">
              <span className="font-semibold text-gray-700">
                Private account?
              </span>{' '}
              Follow <span className="font-semibold">@viralist.live</span> on Instagram so we can view your content.
            </p>
  
            {error && (
              <p className="mt-3 text-sm text-red-500">
                {error}
              </p>
            )}
  
            <Button
              type="button"
              onClick={goNext}
              className="w-full mt-14 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold"
            >
              Continue
            </Button>
          </div>
        )}
  
        {/* STEP 3 */}
        {step === 2 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              What's your TikTok?
            </h1>
  
            <p className="text-base text-gray-500 mb-10">
              Optional, skip this if you don't use TikTok.
            </p>
  
            <Input
              name="tiktokHandle"
              type="text"
              value={formData.tiktokHandle}
              onChange={handleChange}
              placeholder="@username"
              className="h-14 border-0 border-b border-gray-300 rounded-none px-0 text-base shadow-none focus-visible:ring-0"
            />
  
            <p className="mt-4 text-sm text-gray-500 leading-relaxed">
              <span className="font-semibold text-gray-700">
                Private account?
              </span>{' '}
              Follow <span className="font-semibold">@viralist.live</span> on TikTok so we can view your content.
            </p>
  
            <Button
              type="button"
              onClick={goNext}
              className="w-full mt-14 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold"
            >
              Continue
            </Button>
  
            <button
              type="button"
              onClick={goNext}
              className="w-full mt-4 text-sm font-medium text-gray-500"
            >
              Skip for now
            </button>
          </div>
        )}
  
        {/* STEP 4 */}
        {step === 3 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              How many followers do you have?
            </h1>
  
            <p className="text-base text-gray-500 mb-10">
              An approximate number is totally fine.
            </p>
  
            <Input
              name="followerCount"
              type="number"
              value={formData.followerCount}
              onChange={handleChange}
              placeholder="e.g. 1000"
              className="h-14 border-0 border-b border-gray-300 rounded-none px-0 text-base shadow-none focus-visible:ring-0"
            />
  
            <p className="mt-4 text-sm text-gray-500">
              Minimum 100 followers required for approval.
            </p>
  
            {error && (
              <p className="mt-3 text-sm text-red-500">
                {error}
              </p>
            )}
  
            <Button
              type="button"
              onClick={goNext}
              className="w-full mt-14 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold"
            >
              Continue
            </Button>
          </div>
        )}
  
        {/* STEP 5 */}
        {step === 4 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              Where do you post most?
            </h1>
  
            <p className="text-base text-gray-500 mb-10">
              Pick your primary platform.
            </p>
  
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  setFormData(prev => ({
                    ...prev,
                    primaryPlatform: 'instagram',
                  }))
                }
                className={`w-full rounded-2xl border p-5 text-left transition-all ${
                  formData.primaryPlatform === 'instagram'
                    ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white border-transparent shadow-md'
                    : 'bg-white border-gray-200 text-black'
                }`}
              >
                <p className="font-semibold text-base">
                  Instagram
                </p>
                <p
                  className={`text-sm mt-1 ${
                    formData.primaryPlatform === 'instagram'
                      ? 'text-white/80'
                      : 'text-gray-500'
                  }`}
                >
                  Stories, Reels and posts
                </p>
              </button>
  
              <button
                type="button"
                onClick={() =>
                  setFormData(prev => ({
                    ...prev,
                    primaryPlatform: 'tiktok',
                  }))
                }
                className={`w-full rounded-2xl border p-5 text-left transition-all ${
                  formData.primaryPlatform === 'tiktok'
                    ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white border-transparent shadow-md'
                    : 'bg-white border-gray-200 text-black'
                }`}
              >
                <p className="font-semibold text-base">
                  TikTok
                </p>
                <p
                  className={`text-sm mt-1 ${
                    formData.primaryPlatform === 'tiktok'
                      ? 'text-white/80'
                      : 'text-gray-500'
                  }`}
                >
                  Short-form video content
                </p>
              </button>
            </div>
  
            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}




  <Button
     type="button"
     onClick={goNext}
      className="w-full mt-14 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold"
        >
    Continue
  </Button>
  
          </div>
        )}


        {/* STEP 6 */}
        {step === 5 && (
          <div>
            <h1 className="text-[34px] leading-tight font-bold text-black mb-3">
              What are you into?
            </h1>

            <p className="text-base text-gray-500 mb-2">
              Pick your 3 favorite categories.
            </p>

            <p className="text-sm font-medium text-gray-400 mb-8">
              {formData.favoriteCategories.length} of 3 selected
            </p>

            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => {
                const selected =
                  formData.favoriteCategories.includes(category);

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className={`min-h-[72px] rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                      selected
                        ? 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-white border-transparent shadow-md'
                        : 'bg-white border-gray-200 text-gray-800'
                    }`}

                    >
                    {category}
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              onClick={goNext}
              disabled={
                loading ||
                formData.favoriteCategories.length !== 3
              }
              className="w-full mt-10 h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold disabled:opacity-35"
            >
              {loading ? 'Creating Profile...' : 'Continue Setup'}
            </Button>
          </div>
        )}

{/* STEP 7 - PROFILE PHOTO */}
        {step === 6 && (
          <div className="flex flex-col min-h-[70vh]">

            <div className="flex-1 flex flex-col items-center justify-center text-center">

             {/* Profile photo circle */}
<button
  type="button"
  onClick={chooseProfilePhoto}
  className="relative cursor-pointer"
>
  <div className="w-44 h-44 rounded-full border-2 border-[#155e68] bg-[#eef3f2] flex items-center justify-center overflow-hidden">
    {profilePreview ? (
      <img
        src={profilePreview}
        alt="Profile preview"
        className="w-full h-full object-cover"
      />
    ) : (
      <Camera className="w-16 h-16 text-[#155e68]" />
    )}
  </div>

  {/* Plus button */}
  <div className="absolute bottom-0 right-0 w-14 h-14 rounded-full bg-[#155e68] text-white flex items-center justify-center text-3xl shadow-md">
    +
  </div>
</button>

              <h1 className="text-[34px] leading-tight font-bold text-black mt-12 mb-3">
                Add your profile photo
              </h1>

              <p className="text-base text-gray-500">
                Show off the face behind the content.
              </p>

            </div>

            {error && (
              <p className="mb-3 text-center text-sm text-red-500">
                {error}
              </p>
            )}

<Button
              type="button"
              onClick={handleSubmit}
              disabled={!profileImage || loading}
              className="w-full h-14 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white font-semibold disabled:opacity-35"
            >
              {loading ? 'Creating Profile...' : 'Continue'}
            </Button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full mt-4 text-sm font-medium text-gray-400"
            >
              Not now
            </button>

          </div>
        )}


  
      </div>
    </div>
  );
};

export default InfluencerSignup;
