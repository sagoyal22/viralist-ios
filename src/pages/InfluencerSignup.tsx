
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

  useEffect(() => {
    if (!user) {
      navigate('/auth?type=influencer');
      return;
    }
  }, [user, navigate]);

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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Tell us about yourself to get started</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Influencer Profile</CardTitle>
            <CardDescription>
              Complete your profile to start earning rewards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagramHandle">Instagram Handle</Label>
                <Input
                  id="instagramHandle"
                  name="instagramHandle"
                  type="text"
                  value={formData.instagramHandle}
                  onChange={handleChange}
                  placeholder="@username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tiktokHandle">TikTok Handle (Optional)</Label>
                <Input
                  id="tiktokHandle"
                  name="tiktokHandle"
                  type="text"
                  value={formData.tiktokHandle}
                  onChange={handleChange}
                  placeholder="@username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="followerCount">Follower Count</Label>
                <Input
                  id="followerCount"
                  name="followerCount"
                  type="number"
                  value={formData.followerCount}
                  onChange={handleChange}
                  placeholder="Number of followers"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="primaryPlatform">Primary Platform</Label>
                <Select onValueChange={handleSelectChange} defaultValue="instagram">
                  <SelectTrigger>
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

              {/* Verification Instructions */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 mt-6 mb-6">
                <div className="text-sm text-gray-700">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">🔒</span>
                    <span className="font-semibold text-purple-700">Want to get verified on Viraalist?</span>
                  </div>
                  <p className="mb-3">To be eligible for verification and start submitting tasks:</p>
                  <ul className="space-y-1 mb-3 text-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-purple-500">•</span>
                      Follow us on Instagram @viraalist and make sure we follow you back
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-purple-500">•</span>
                      Have at least 50 followers on your primary platform
                    </li>
                  </ul>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">✨</span>
                    <span className="text-sm font-medium text-purple-700">
                      Our team will review your profile manually and approve verified influencers — so make sure your info is accurate!
                    </span>
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium py-3 text-base transition-opacity" 
                disabled={loading}
              >
                {loading ? 'Creating Profile...' : 'Submit Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InfluencerSignup;
