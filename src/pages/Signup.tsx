
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Signup = () => {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  const userType = searchParams.get('type') || 'influencer';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    businessName: '',
    location: '',
    bio: '',
    industry: ''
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

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, industry: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Starting signup process for:', userType);
      
      // Sign up the user first
      const { data: signUpData, error: signUpError } = await signUp(formData.email, formData.password);
      
      if (signUpError) {
        console.error('Signup error:', signUpError);
        
        // Handle rate limiting specifically
        if (signUpError.message.includes('security purposes') || signUpError.message.includes('rate limit')) {
          setError('Please wait a moment before trying again. For security purposes, there is a brief delay between signup attempts.');
          return;
        }
        
        setError(signUpError.message);
        return;
      }

      console.log('Signup successful, user data:', signUpData);

      if (userType === 'business') {
        // For businesses: Check if we have a session (immediate login) or just user confirmation needed
        if (signUpData?.session?.user) {
          // User is immediately logged in (email confirmation disabled)
          const userId = signUpData.session.user.id;
          console.log('Creating business profile with session user_id:', userId);
          
          // Create business profile using the session user ID
          const { error: businessError } = await supabase
            .from('businesses')
            .insert({
              user_id: userId,
              business_name: formData.businessName,
              industry: formData.industry as any,
              location: formData.location,
              description: formData.bio
            });

          if (businessError) {
            console.error('Business creation error:', businessError);
            throw businessError;
          }

          console.log('Business profile created successfully');
          
          toast({
            title: "Business Account Created",
            description: "Your business account has been created successfully!",
          });
          
          // User is already authenticated, navigate to main page
          navigate('/');
        } else if (signUpData?.user && !signUpData.user.email_confirmed_at) {
          // Email confirmation required for businesses
          toast({
            title: "Email Confirmation Required",
            description: "Please check your email and click the confirmation link. After confirming, sign in to complete your business profile setup.",
          });
          
          setError('Please check your email and confirm your account. After confirmation, sign in and we\'ll help you complete your business profile setup.');
          
          // Redirect to auth page after a short delay
          setTimeout(() => {
            navigate('/auth');
          }, 3000);
          return;
        } else {
          throw new Error('Unexpected signup response for business account');
        }
      } else {
        // For influencers: require email confirmation
        if (!signUpData?.session && signUpData?.user && !signUpData.user.email_confirmed_at) {
          // Email confirmation required for influencers
          toast({
            title: "Email Confirmation Required",
            description: "Please check your email and click the confirmation link to complete your registration.",
          });
          
          setError('Please check your email and confirm your account before continuing. After confirmation, you can sign in to complete your profile setup.');
          
          // Redirect to auth page after a short delay
          setTimeout(() => {
            navigate('/auth');
          }, 3000);
          return;
        }

        // If influencer has immediate session (email confirmation disabled)
        if (signUpData?.session?.user) {
          const userId = signUpData.session.user.id;
          console.log('Creating influencer profile with user_id:', userId);

          // Create influencer profile
          const { data: viralUsername, error: usernameError } = await supabase
            .rpc('generate_viral_username');

          if (usernameError) throw usernameError;

          const { error: influencerError } = await supabase
            .from('influencers')
            .insert({
              user_id: userId,
              username: formData.fullName,
              full_name: formData.fullName,
              email: formData.email,
              platform: 'instagram',
              terms_accepted: true,
              verification_status: 'pending',
              is_verified: false,
              viral_username: viralUsername,
              follows_viralist: false
            });

          if (influencerError) throw influencerError;

          toast({
            title: "Influencer Account Created",
            description: "Your account has been created successfully!",
          });
          
          navigate('/');
        }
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
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            {userType === 'business' ? <Building2 className="w-8 h-8 text-white" /> : <User className="w-8 h-8 text-white" />}
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">
            {userType === 'business' ? 'Create Business Account' : 'Sign Up as Influencer'}
          </h1>
          <p className="text-gray-600">
            {userType === 'business' ? 'Join businesses connecting with influencers' : 'Connect with local businesses and earn rewards'}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{userType === 'business' ? 'Business Signup' : 'Influencer Signup'}</CardTitle>
            <CardDescription>
              {userType === 'business' ? 'Create your business profile to get started' : 'Create your influencer profile to start earning'}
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
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              {userType === 'business' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name</Label>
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
                    <Label htmlFor="location">Location</Label>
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
                    <Label htmlFor="industry">Industry</Label>
                    <Select onValueChange={handleSelectChange}>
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

              <div className="space-y-2">
                <Label htmlFor="bio">{userType === 'business' ? 'About Your Business' : 'Bio'}</Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder={userType === 'business' ? 'Tell us about your business...' : 'Tell us about yourself...'}
                  rows={3}
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>
                {loading ? 'Creating Account...' : `Create ${userType === 'business' ? 'Business' : 'Influencer'} Account`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Signup;
