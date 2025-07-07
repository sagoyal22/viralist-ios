
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Building2 } from 'lucide-react';

const Auth = () => {
  const { user, signIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userType, setUserType] = useState<'influencer' | 'business' | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
  });

  // Handle redirect after login - check profile completion
  useEffect(() => {
    const handleRedirect = async () => {
      if (!user || redirecting) return;

      console.log('Processing redirect for user:', user.email);
      setRedirecting(true);

      try {
        // Check if user is the hardcoded admin first
        if (user.email === 'viralist.llc@gmail.com') {
          console.log('Admin user detected, redirecting to admin dashboard');
          navigate('/admin/dashboard', { replace: true });
          return;
        }

        // Get user type from metadata or database
        const userType = user.user_metadata?.user_type;
        console.log('User type from metadata:', userType);

        if (userType === 'business') {
          // Check if business profile exists
          const { data: businessData } = await supabase
            .from('businesses')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();

          if (businessData) {
            navigate(`/business/${businessData.id}/dashboard`, { replace: true });
          } else {
            navigate('/business-signup', { replace: true });
          }
          return;
        }
        
        if (userType === 'influencer') {
          // Check if influencer profile exists
          const { data: influencerData } = await supabase
            .from('influencers')
            .select('id, is_verified, verification_status')
            .eq('user_id', user.id)
            .maybeSingle();

          if (influencerData) {
            // Profile exists, check verification status
            if (influencerData.is_verified && influencerData.verification_status === 'approved') {
              navigate('/businesses', { replace: true });
            } else {
              navigate('/pending-verification', { replace: true });
            }
          } else {
            navigate('/onboarding', { replace: true });
          }
          return;
        }

        // Fallback: check existing data for users without metadata
        const { data: businessData } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (businessData) {
          navigate(`/business/${businessData.id}/dashboard`, { replace: true });
          return;
        }

        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id, is_verified, verification_status')
          .eq('user_id', user.id)
          .maybeSingle();

        if (influencerData) {
          if (influencerData.is_verified && influencerData.verification_status === 'approved') {
            navigate('/businesses', { replace: true });
          } else {
            navigate('/pending-verification', { replace: true });
          }
          return;
        }

        // No profile found, redirect to onboarding
        navigate('/onboarding', { replace: true });
      } catch (error) {
        console.error('Error during redirect:', error);
        navigate('/onboarding', { replace: true });
      } finally {
        setRedirecting(false);
      }
    };

    if (user && !redirecting) {
      setTimeout(handleRedirect, 100);
    }
  }, [user, navigate, redirecting]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('Attempting sign in with:', signInData.email);

    try {
      const { error } = await signIn(signInData.email, signInData.password);
      
      if (error) {
        console.error('Sign in error:', error);
        setError(error.message || 'An error occurred during sign in');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Unexpected sign in error:', err);
      setError('An unexpected error occurred during sign in');
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (signUpData.email === 'viralist.llc@gmail.com') {
      setError('This email cannot be used for public signup. Please contact support.');
      setLoading(false);
      return;
    }

    if (!userType) {
      setError('Please select whether you are an Influencer or a Business');
      setLoading(false);
      return;
    }

    console.log('Attempting sign up with:', signUpData.email, 'as', userType);

    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            user_type: userType
          }
        }
      });
      
      if (error) {
        console.error('Sign up error:', error);
        setError(error.message || 'An error occurred during sign up');
        setLoading(false);
      } else {
        setError('');
        setLoading(false);
        alert('Please check your email to confirm your account!');
      }
    } catch (err: any) {
      console.error('Unexpected sign up error:', err);
      setError('An unexpected error occurred during sign up');
      setLoading(false);
    }
  };

  // Show loading screen while auth is loading or redirecting
  if (authLoading || (user && redirecting)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {authLoading ? 'Loading...' : 'Redirecting...'}
          </p>
        </div>
      </div>
    );
  }

  // Don't render auth form if user is already logged in
  if (user && !redirecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Welcome to Viralist</h1>
          <p className="text-gray-600">Connect with local businesses and start earning rewards</p>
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
                      disabled={loading}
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
                      disabled={loading}
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600" 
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
                <CardTitle>Sign Up</CardTitle>
                <CardDescription>
                  Create your account to get started
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                      required
                      disabled={loading}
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
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>I am a:</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        onClick={() => setUserType('influencer')}
                        variant={userType === 'influencer' ? 'default' : 'outline'}
                        className="flex flex-col items-center p-4 h-auto"
                        disabled={loading}
                      >
                        <User className="w-6 h-6 mb-2" />
                        <span>Influencer</span>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setUserType('business')}
                        variant={userType === 'business' ? 'default' : 'outline'}
                        className="flex flex-col items-center p-4 h-auto"
                        disabled={loading}
                      >
                        <Building2 className="w-6 h-6 mb-2" />
                        <span>Business</span>
                      </Button>
                    </div>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600" 
                    disabled={!userType || loading}
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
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
