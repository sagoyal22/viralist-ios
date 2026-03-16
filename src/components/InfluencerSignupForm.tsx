
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';

interface FormData {
  name: string;
  phoneNumber: string;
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
    phoneNumber: '',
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

    const rawPhone = formData.phoneNumber.replace(/\D/g, '');
    if (rawPhone.length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number (at least 10 digits).",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { data: basicProfile, error: basicError } = await supabase
        .rpc('ensure_influencer_profile', { p_user_id: user!.id });

      if (basicError) {
        console.log('Basic profile creation error:', basicError);
      }

      const { error: updateError } = await supabase
        .from('influencers')
        .update({
          full_name: formData.name,
          phone_number: formData.phoneNumber.trim(),
          instagram_handle: formData.instagramHandle,
          tiktok_handle: formData.tiktokHandle,
          platform: formData.platform,
          terms_accepted: formData.termsAccepted,
          verification_status: 'pending',
          is_verified: false,
          follows_viralist: false
        })
        .eq('user_id', user!.id);

      if (updateError) throw updateError;

      // Send confirmation SMS
      try {
        const confirmationLink = `${window.location.origin}/verification`;
        await supabase.functions.invoke('send-influencer-sms', {
          body: {
            to: formData.phoneNumber.trim(),
            message: `Welcome to Viralist, ${formData.name.split(' ')[0]}! 🎉 Your profile is under review.\n\nCheck your status here: ${confirmationLink}\n\nRemember to follow @viralist.live on Instagram!`
          }
        });
      } catch (smsErr) {
        console.warn('SMS send failed (non-blocking):', smsErr);
      }

      toast({
        title: "Application Submitted",
        description: "Your influencer profile has been created! Check your phone for a confirmation text.",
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
    <div className="min-h-screen bg-white">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Complete Your Profile</h1>
          <p className="text-gray-500">Fill out your information to get started as an influencer</p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-6 transition-all hover:shadow-lg focus-within:shadow-lg">
          <h2 className="text-xl font-bold text-black mb-6">Influencer Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium text-gray-700">Phone Number *</Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                placeholder="e.g. (555) 123-4567"
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Phone number"
                required
              />
              <p className="text-xs text-gray-500">We'll send you a confirmation text and reward alerts here.</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Primary Platform *</Label>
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
              <Label htmlFor="instagramHandle" className="text-sm font-medium text-gray-700">Instagram Handle</Label>
              <Input
                id="instagramHandle"
                type="text"
                placeholder="@your_handle"
                value={formData.instagramHandle}
                onChange={(e) => setFormData({...formData, instagramHandle: e.target.value})}
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="Instagram handle"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tiktokHandle" className="text-sm font-medium text-gray-700">TikTok Handle</Label>
              <Input
                id="tiktokHandle"
                type="text"
                placeholder="@your_handle"
                value={formData.tiktokHandle}
                onChange={(e) => setFormData({...formData, tiktokHandle: e.target.value})}
                className="w-full rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/20 px-4 py-2 text-sm"
                aria-label="TikTok handle"
              />
            </div>

            <div className="rounded-xl border border-black/10 bg-gray-50 p-4 mt-4 text-sm text-gray-700">
              <h3 className="font-bold text-black mb-2">Want to get verified on Viralist?</h3>
              <ul className="list-disc ml-4 space-y-1 text-black">
                <li>Follow @Viralist on Instagram</li>
                <li>Submit your profile for review</li>
                <li>Wait for our team to verify your account</li>
                <li>Get access to exclusive tasks and higher rewards</li>
              </ul>
            </div>

            <div className="flex items-center space-x-2 mt-6">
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

export default InfluencerSignupForm;
