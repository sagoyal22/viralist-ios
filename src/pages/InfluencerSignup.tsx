
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { track, endTiming } from '@/lib/analytics';

const InfluencerSignup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    instagramHandle: '',
    tiktokHandle: '',
    followerCount: '',
    primaryPlatform: 'instagram'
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const followerCount = parseInt(formData.followerCount) || 0;
      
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
          terms_accepted: true,
          verification_status: 'pending',
          is_verified: false,
          follows_viralist: false,
          viral_username: viralUsername
        });

      if (influencerError) throw influencerError;

      toast({
        title: "Profile Created",
        description: "Your influencer profile has been created successfully!",
      });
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
    <div className="min-h-screen bg-white">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Complete Your Profile</h1>
          <p className="text-gray-500">Tell us about yourself to get started</p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-6 transition-all hover:shadow-lg focus-within:shadow-lg">
          <h2 className="text-xl font-bold text-black mb-2">Influencer Profile</h2>
          <p className="text-gray-500 text-sm mb-6">Complete your profile to start earning rewards</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">Full Name *</Label>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagramHandle" className="text-sm font-medium text-gray-700">Instagram Handle</Label>
              <Input
                id="instagramHandle"
                name="instagramHandle"
                type="text"
                value={formData.instagramHandle}
                onChange={handleChange}
                placeholder="@username"
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Instagram handle"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tiktokHandle" className="text-sm font-medium text-gray-700">TikTok Handle (Optional)</Label>
              <Input
                id="tiktokHandle"
                name="tiktokHandle"
                type="text"
                value={formData.tiktokHandle}
                onChange={handleChange}
                placeholder="@username"
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="TikTok handle"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="followerCount" className="text-sm font-medium text-gray-700">Follower Count (Approximate) *</Label>
              <Input
                id="followerCount"
                name="followerCount"
                type="number"
                value={formData.followerCount}
                onChange={handleChange}
                placeholder="e.g., 1000"
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Follower count"
                required
              />
              <p className="text-xs text-gray-500">
                Minimum 100 followers required for approval.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="primaryPlatform" className="text-sm font-medium text-gray-700">Primary Platform *</Label>
              <Select onValueChange={handleSelectChange} defaultValue="instagram">
                <SelectTrigger className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm">
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="rounded-xl border border-black/10 bg-gray-50 p-4 mt-4 text-sm text-gray-700">
              <h3 className="font-bold text-black mb-2">Want to get verified on Viralist?</h3>
              <ul className="list-disc ml-4 space-y-1 text-black">
                <li>Follow @Viralist on Instagram and make sure we follow you back</li>
                <li>Have at least 50 followers on your primary platform</li>
              </ul>
              <div className="mt-3 p-3 bg-white rounded-lg">
                <p className="text-sm font-medium text-black">
                  ✨ Our team will review your profile manually and approve verified influencers — so make sure your info is accurate!
                </p>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-medium px-6 py-3 rounded-full shadow-md hover:shadow-lg transition-all mt-6"
              aria-label="Submit influencer profile"
              disabled={loading}
            >
              {loading ? 'Creating Profile...' : 'Submit Profile'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InfluencerSignup;
