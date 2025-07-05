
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
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userType, setUserType] = useState<'influencer' | 'business' | null>(null);
  
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
  });

  // Auto-logout in development mode for testing
  useEffect(() => {
    const autoLogoutInDev = async () => {
      if (process.env.NODE_ENV === 'development' && user) {
        console.log('Development mode: Auto-logging out for testing');
        try {
          await supabase.auth.signOut();
        } catch (error) {
          console.error('Error during auto-logout:', error);
        }
      }
    };
    
    autoLogoutInDev();
  }, [user]);

  // Handle redirect after login
  useEffect(() => {
    const checkUserAndRedirect = async () => {
      if (!user) return;

      try {
        // Check if user is the hardcoded admin first
        if (user.email === 'viralist.llc@gmail.com') {
          console.log('Admin user detected, redirecting to admin dashboard');
          
          // Check if they exist in admin_users table
          const { data: adminData } = await supabase
            .from('admin_users')
            .select('role')
            .eq('user_id', user.id)
            .eq('role', 'developer')
            .single();

          if (adminData) {
            navigate('/admin/dashboard');
            return;
          }
        }

        // Check for saved user type from signup
        const savedUserType = localStorage.getItem('signupUserType');
        
        if (savedUserType === 'business') {
          localStorage.removeItem('signupUserType');
          navigate('/business-signup');
          return;
        }
        
        if (savedUserType === 'influencer') {
          localStorage.removeItem('signupUserType');
          navigate('/onboarding');
          return;
        }

        // If no saved type, check existing user data
        // Check if user is a business
        const { data: businessData } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (businessData) {
          navigate(`/business/${businessData.id}/dashboard`);
          return;
        }

        // Check if user is an influencer
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (influencerData) {
          navigate('/businesses');
          return;
        }

        // If neither, redirect to onboarding
        navigate('/onboarding');
      } catch (error) {
        console.error('Error checking user type:', error);
        // Default redirect for errors - go to onboarding for new users
        navigate('/onboarding');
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

    console.log('Attempting sign in with:', signInData.email);

    try {
      const { error } = await signIn(signInData.email, signInData.password);
      
      if (error) {
        console.error('Sign in error:', error);
        setError(error.message || 'An error occurred during sign in');
      }
    } catch (err: any) {
      console.error('Unexpected sign in error:', err);
      setError('An unexpected error occurred during sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Prevent admin email from signing up through public flow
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
      // Save user type to localStorage before signup
      localStorage.setItem('signupUserType', userType);

      const { error } = await signUp(signUpData.email, signUpData.password);
      
      if (error) {
        console.error('Sign up error:', error);
        setError(error.message || 'An error occurred during sign up');
        localStorage.removeItem('signupUserType'); // Clean up on error
      } else {
        setError('');
        alert('Please check your email to confirm your account!');
      }
    } catch (err: any) {
      console.error('Unexpected sign up error:', err);
      setError('An unexpected error occurred during sign up');
      localStorage.removeItem('signupUserType');
    } finally {
      setLoading(false);
    }
  };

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
                  <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>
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

                  {/* User Type Selection */}
                  <div className="space-y-3">
                    <Label>I am a:</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        onClick={() => setUserType('influencer')}
                        variant={userType === 'influencer' ? 'default' : 'outline'}
                        className="flex flex-col items-center p-4 h-auto"
                      >
                        <User className="w-6 h-6 mb-2" />
                        <span>Influencer</span>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setUserType('business')}
                        variant={userType === 'business' ? 'default' : 'outline'}
                        className="flex flex-col items-center p-4 h-auto"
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
                    className="w-full bg-gradient-primary hover:opacity-90" 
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
