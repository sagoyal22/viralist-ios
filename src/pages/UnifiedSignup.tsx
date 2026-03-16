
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const UnifiedSignup = () => {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [accountType, setAccountType] = useState<'influencer' | 'business'>('influencer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    businessName: '',
    location: '',
    bio: '',
    industry: '',
    instagramHandle: '',
    tiktokHandle: '',
    primaryPlatform: 'instagram'
  });

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent duplicate submissions
    if (loading) return;
    
    setLoading(true);
    setError('');

    try {
      let emailToUse = formData.email;

      if (accountType === 'influencer') {
        const rawPhone = formData.phoneNumber.replace(/\D/g, '');
        if (rawPhone.length < 10) {
          setError('Please enter a valid phone number (at least 10 digits).');
          setLoading(false);
          return;
        }
        emailToUse = `${rawPhone}@viralist.app`;
        localStorage.setItem('influencer_signup_phone', formData.phoneNumber.trim());
      }

      console.log('Starting signup process for:', accountType);
      
      // Sign up the user
      const { data: signUpData, error: signUpError } = await signUp(emailToUse, formData.password);
      
      if (signUpError) {
        console.error('Signup error:', signUpError);
        setError(signUpError.message);
        return;
      }

      // Get the user from the signup response
      const newUser = signUpData?.user;
      
      if (!newUser) {
        setError('Please check your email and confirm your account before continuing.');
        toast({
          title: "Email Confirmation Required",
          description: "Please check your email and confirm your account to complete registration.",
        });
        return;
      }

      console.log('User created successfully:', newUser.id);

      if (accountType === 'business') {
        // Create business profile
        console.log('Creating business profile...');
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .insert({
            user_id: newUser.id,
            business_name: formData.businessName,
            industry: formData.industry as any,
            location: formData.location,
            description: formData.bio
          })
          .select()
          .single();

        if (businessError) {
          console.error('Business creation error:', businessError);
          throw businessError;
        }

        console.log('Business profile created successfully');
        toast({
          title: "Business Account Created",
          description: "Your business profile is being set up!",
        });
        
        // Navigate to business success page
        navigate(`/business/${businessData.id}/success`);
        return;
      } else {
        // Create influencer profile
        console.log('Creating influencer profile...');
        
        // Generate viral username
        const { data: viralUsername, error: usernameError } = await supabase
          .rpc('generate_viral_username');

        if (usernameError) {
          console.error('Username generation error:', usernameError);
          throw usernameError;
        }

        const { error: influencerError } = await supabase
          .from('influencers')
          .insert({
            user_id: newUser.id,
            username: formData.instagramHandle || formData.fullName,
            full_name: formData.fullName,
            phone_number: formData.phoneNumber || undefined,
            instagram_handle: formData.instagramHandle,
            tiktok_handle: formData.tiktokHandle,
            platform: formData.primaryPlatform as any,
            terms_accepted: true,
            verification_status: 'pending', // Explicitly set to pending
            is_verified: false, // Explicitly set to false
            viral_username: viralUsername,
            follows_viralist: false,
            pending_reason: "Your application is under review. Please follow @viralist.live on Instagram and ensure you have at least 100 followers. We'll verify your account manually and notify you once approved."
          });

        if (influencerError) {
          console.error('Influencer creation error:', influencerError);
          throw influencerError;
        }

        console.log('Influencer profile created successfully');
        
        // Also add to admin verification queue
        const { error: adminQueueError } = await supabase
          .from('admin_verification_queue')
          .insert({
            user_id: newUser.id,
            instagram_handle: formData.instagramHandle,
            follower_count: 0,
            status: 'pending'
          });

        if (adminQueueError) {
          console.error('Admin queue error (non-blocking):', adminQueueError);
        }

        toast({
          title: "Influencer Account Created",
          description: "Please check your email to confirm your account!",
        });
      }

      // Only navigate to /auth for influencers
      if (accountType === 'influencer') {
        navigate('/auth');
      }

    } catch (error: any) {
      console.error('Signup error:', error);
      setError(error.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const industries = [
    'restaurant', 'retail', 'fitness', 'beauty', 'entertainment', 
    'healthcare', 'education', 'technology', 'other'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            {accountType === 'business' ? <Building2 className="w-8 h-8 text-white" /> : <User className="w-8 h-8 text-white" />}
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">Join Viralist</h1>
          <p className="text-gray-600">Choose your account type and get started</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create Your Account</CardTitle>
            <CardDescription>
              Select your account type and fill in your details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Account Type Selection */}
              <div className="space-y-3">
                <Label>I want to join as:</Label>
                <RadioGroup
                  value={accountType}
                  onValueChange={(value) => setAccountType(value as 'influencer' | 'business')}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value="influencer" id="influencer" />
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-pink-600" />
                      <div>
                        <Label htmlFor="influencer" className="font-medium">Influencer</Label>
                        <p className="text-sm text-gray-500">Connect with businesses and earn rewards</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value="business" id="business" />
                    <div className="flex items-center space-x-2">
                      <Building2 className="w-5 h-5 text-blue-600" />
                      <div>
                        <Label htmlFor="business" className="font-medium">Business</Label>
                        <p className="text-sm text-gray-500">Find influencers to promote your business</p>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Basic Information */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              {accountType === 'influencer' ? (
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number *</Label>
                  <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder="e.g. (555) 123-4567"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                  <p className="text-xs text-muted-foreground">We'll text you a confirmation link and reward alerts here.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Business-specific fields */}
              {accountType === 'business' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      name="businessName"
                      type="text"
                      value={formData.businessName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry *</Label>
                    <Select onValueChange={(value) => handleSelectChange('industry', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map(industry => (
                          <SelectItem key={industry} value={industry}>
                            {industry.charAt(0).toUpperCase() + industry.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {/* Influencer-specific fields */}
              {accountType === 'influencer' && (
                <>
                  <div className="space-y-2">
                    <Label>Primary Platform *</Label>
                    <RadioGroup
                      value={formData.primaryPlatform}
                      onValueChange={(value) => handleSelectChange('primaryPlatform', value)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="instagram" id="platform-instagram" />
                        <Label htmlFor="platform-instagram">Instagram</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tiktok" id="platform-tiktok" />
                        <Label htmlFor="platform-tiktok">TikTok</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instagramHandle">Instagram Handle</Label>
                    <Input
                      id="instagramHandle"
                      name="instagramHandle"
                      type="text"
                      placeholder="@your_handle"
                      value={formData.instagramHandle}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tiktokHandle">TikTok Handle</Label>
                    <Input
                      id="tiktokHandle"
                      name="tiktokHandle"
                      type="text"
                      placeholder="@your_handle"
                      value={formData.tiktokHandle}
                      onChange={handleChange}
                    />
                  </div>
                </>
              )}

              {/* Bio/Description */}
              <div className="space-y-2">
                <Label htmlFor="bio">
                  {accountType === 'business' ? 'About Your Business' : 'Bio'}
                </Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder={accountType === 'business' ? 'Tell us about your business...' : 'Tell us about yourself...'}
                  rows={3}
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full disabled:opacity-50 disabled:cursor-not-allowed" 
                disabled={loading}
              >
                {loading ? 'Creating Account...' : `Create ${accountType === 'business' ? 'Business' : 'Influencer'} Account`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UnifiedSignup;
