
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Welcome to Viralist</h1>
          <p className="text-gray-600">Complete your influencer profile to get started</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Influencer Onboarding</CardTitle>
            <CardDescription>
              Tell us about yourself and your social media presence
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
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
                  value={formData.primaryPlatform}
                  onValueChange={(value) => setFormData({...formData, primaryPlatform: value})}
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
                <Label htmlFor="instagramHandle">Instagram Handle *</Label>
                <Input
                  id="instagramHandle"
                  type="text"
                  placeholder="@your_handle"
                  value={formData.instagramHandle}
                  onChange={(e) => setFormData({...formData, instagramHandle: e.target.value})}
                  required
                />
                <p className="text-xs text-gray-500">
                  Required for verification. You must follow @viraalist to be approved.
                </p>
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

              <div className="space-y-2">
                <Label htmlFor="followerCount">Follower Count (Approximate) *</Label>
                <Input
                  id="followerCount"
                  type="number"
                  placeholder="e.g., 1000"
                  value={formData.followerCount}
                  onChange={(e) => setFormData({...formData, followerCount: e.target.value})}
                  required
                />
                <p className="text-xs text-gray-500">
                  Minimum 100 followers required for approval.
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Verification Process:</strong>
                  <br />
                  1. Follow @viraalist on Instagram
                  <br />
                  2. Have at least 100 followers
                  <br />
                  <em>All applications are manually reviewed by our team.</em>
                </AlertDescription>
              </Alert>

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
                {loading ? 'Submitting Application...' : 'Submit for Review'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
