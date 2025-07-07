
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { User } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  instagramHandle: string;
  tiktokHandle: string;
  platform: 'instagram' | 'tiktok';
  termsAccepted: boolean;
}

const InfluencerSignupForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: user?.email || '',
    instagramHandle: '',
    tiktokHandle: '',
    platform: 'instagram',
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

    if (!formData.instagramHandle && !formData.tiktokHandle) {
      toast({
        title: "Handle Required",
        description: "Please provide at least one social media handle.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // First ensure basic profile exists
      const { data: basicProfile, error: basicError } = await supabase
        .rpc('ensure_influencer_profile', { user_id: user!.id });

      if (basicError) {
        console.log('Basic profile creation error:', basicError);
      }

      // Then update with detailed information - ensure verification_status is explicitly set
      const { error: updateError } = await supabase
        .from('influencers')
        .update({
          full_name: formData.name,
          email: formData.email,
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle,
          platform: formData.platform,
          terms_accepted: formData.termsAccepted,
          verification_status: 'pending', // Explicitly set to pending
          is_verified: false, // Explicitly set to false
          follows_viralist: false
        })
        .eq('user_id', user!.id);

      if (updateError) throw updateError;

      toast({
        title: "Application Submitted",
        description: "Your influencer profile has been created! Please follow @Viralist on Instagram for verification.",
      });
      
      navigate('/pending-verification');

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">Join as Influencer</h1>
          <p className="text-gray-600">Connect with local businesses and earn rewards</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Influencer Signup</CardTitle>
            <CardDescription>
              Create your influencer profile to start earning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Primary Platform *</Label>
                <RadioGroup
                  value={formData.platform}
                  onValueChange={(value) => setFormData({...formData, platform: value as 'instagram' | 'tiktok'})}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="instagram" id="instagram" />
                    <Label htmlFor="instagram">Instagram</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="tiktok" id="tiktok" />
                    <Label htmlFor="tiktok">TikTok</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagramHandle">Instagram Handle</Label>
                <Input
                  id="instagramHandle"
                  type="text"
                  placeholder="@your_handle"
                  value={formData.instagramHandle}
                  onChange={(e) => setFormData({...formData, instagramHandle: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tiktokHandle">TikTok Handle</Label>
                <Input
                  id="tiktokHandle"
                  type="text"
                  placeholder="@your_handle"
                  value={formData.tiktokHandle}
                  onChange={(e) => setFormData({...formData, tiktokHandle: e.target.value})}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="terms"
                  checked={formData.termsAccepted}
                  onCheckedChange={(checked) => 
                    setFormData({...formData, termsAccepted: checked as boolean})
                  }
                />
                <Label htmlFor="terms" className="text-sm">
                  I accept the Terms & Conditions and agree to follow @Viralist on Instagram *
                </Label>
              </div>

              <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>
                {loading ? 'Creating Profile...' : 'Join as Influencer'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InfluencerSignupForm;
