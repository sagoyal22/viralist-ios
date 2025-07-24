
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Building2 } from 'lucide-react';

const Auth = () => {
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const urlUserType = searchParams.get('type') as 'influencer' | 'business';
  const [accountType, setAccountType] = useState<'influencer' | 'business'>(urlUserType || 'influencer');
  
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
  });

  // Handle redirect after login
  useEffect(() => {
    const checkUserAndRedirect = async () => {
      if (!user) return;

      // Check for admin credentials using secure function
      try {
        const { data: isAdmin } = await supabase.rpc('is_user_admin', {
          user_id: user.id
        });

        if (isAdmin) {
          navigate('/admin');
          return;
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
      }

      try {
        // Check if user is a business
        const { data: businessData } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (businessData) {
          navigate(`/business/${businessData.id}/dashboard`);
          return;
        }

        // Check if user is an influencer
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (influencerData) {
          navigate('/businesses');
          return;
        }

        // If neither business nor influencer exists, redirect to appropriate signup
        const savedUserType = localStorage.getItem('signupUserType');
        if (savedUserType === 'business') {
          localStorage.removeItem('signupUserType');
          navigate('/business-signup');
        } else {
          localStorage.removeItem('signupUserType');
          navigate('/influencer-signup');
        }
      } catch (error) {
        console.error('Error checking user type:', error);
        navigate('/businesses');
      }
    };

    if (user) {
      checkUserAndRedirect();
    }
  }, [user, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await signIn(signInData.email, signInData.password);
    
    if (error) {
      setError(error.message);
    }
    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Save user type to localStorage before signup
    localStorage.setItem('signupUserType', accountType);

    const { error } = await signUp(signUpData.email, signUpData.password);
    
    if (error) {
      setError(error.message);
      localStorage.removeItem('signupUserType'); // Clean up on error
    } else {
      setError('');
      alert('Please check your email to confirm your account!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            {accountType === 'business' ? <Building2 className="w-8 h-8 text-white" /> : <User className="w-8 h-8 text-white" />}
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">Welcome to Viralist</h1>
          <p className="text-gray-600">
            {accountType === 'business' 
              ? 'Join as a business and connect with influencers' 
              : 'Start as an influencer and earn rewards'
            }
          </p>
        </div>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          
          <TabsContent value="signin">
            <Card>
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={signInData.email}
                      onChange={(e) => setSignInData({...signInData, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      value={signInData.password}
                      onChange={(e) => setSignInData({...signInData, password: e.target.value})}
                      required
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="flex justify-end mb-4">
                    <Link 
                      to="/forgot-password" 
                      className="text-sm text-[#ec4899] hover:underline transition-all duration-200"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors" 
                    disabled={loading}
                  >
                    {loading ? 'Signing In...' : 'Sign In'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="signup">
            <Card>
              <CardHeader>
                <CardTitle>Create Your Account</CardTitle>
                <CardDescription>
                  Choose your account type and get started
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp} className="space-y-4">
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

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={signUpData.password}
                      onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
                      required
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors" 
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : `Create ${accountType === 'business' ? 'Business' : 'Influencer'} Account`}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Auth;
