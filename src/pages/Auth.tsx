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
import { User, Building2, Shield, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { trackLandingToSignupIntent } from '@/lib/analytics';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { discardOrphanSession } from '@/lib/authCleanup';
import { clearGoogleOAuthIntent, getGoogleOAuthAccountType, getGoogleOAuthIntent } from '@/lib/oauthIntent';

const Auth = () => {
  const {
    user,
    signIn,
    signUp,
    signInWithGoogle
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [awaitingBusinessVerification, setAwaitingBusinessVerification] = useState(false);
  const urlUserType = searchParams.get('type') as 'influencer' | 'business';
  const [accountType, setAccountType] = useState<'influencer' | 'business' | null>(urlUserType || null);
  const [activeTab, setActiveTab] = useState<string>(searchParams.get('tab') === 'signup' ? 'signup' : 'signin');

  const [signInData, setSignInData] = useState({
    email: '',
    password: ''
  });
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: ''
  });
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  // Set signup intent when URL type is provided
  useEffect(() => {
    if (urlUserType) {
      localStorage.setItem('signupUserType', urlUserType);
    }
  }, [urlUserType]);

  // Google sign-in with no matching Viralist account bounces back here
  useEffect(() => {
    if (searchParams.get('reason') === 'no_account') {
      setActiveTab('signup');
      setError('No existing Viralist account was found for this Google email. Please choose Influencer or Business and sign up first.');
    }
  }, [searchParams]);


  // Restore business verification state on mount
  useEffect(() => {
    const businessVerificationPending = localStorage.getItem('business_verification_in_progress') === '1';
    const storedEmail = localStorage.getItem('business_verification_email');
    if (businessVerificationPending && storedEmail) {
      setAwaitingBusinessVerification(true);
      setSignInData(prev => ({ ...prev, email: storedEmail }));
    }
  }, []);

  // Handle redirect after login
  useEffect(() => {
    const checkUserAndRedirect = async () => {
      if (!user) return;

      console.log('Auth redirect check - User:', user.email, 'User ID:', user.id);

      // Check for admin credentials with OTP requirement
      if (user.email === 'viralist.llc@gmail.com') {
        const otpVerified = localStorage.getItem('admin_otp_verified') === '1';
        const inProgress = localStorage.getItem('admin_verification_in_progress') === '1';
        if (otpVerified) {
          navigate('/admin');
        } else {
          // Ensure we don't redirect before verification is complete
          if (!inProgress) {
            await supabase.auth.signOut({ scope: 'local' });
          }
        }
        return;
      }
      // Business 2FA in-progress guard (only check in-progress, not the initial check flag)
      const businessInProgress = localStorage.getItem('business_verification_in_progress') === '1';
      const pendingEmail = (localStorage.getItem('business_verification_email') || '').toLowerCase();
      if (businessInProgress) {
        if (pendingEmail && pendingEmail === (user.email || '').toLowerCase()) {
          console.log('Business 2FA in progress for this user, signing out to show code entry');
          await supabase.auth.signOut({ scope: 'local' });
          return;
        } else {
          console.log('Clearing stale business 2FA flags');
          localStorage.removeItem('business_verification_in_progress');
          localStorage.removeItem('business_verification_email');
        }
      }

      try {
        // Check if user is a business (pick oldest store as default)
        const {
          data: businessList
        } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(1);
        const businessData = businessList && businessList[0];
        console.log('Business check:', businessData);
        if (businessData) {
          console.log('Redirecting to business dashboard:', businessData.id);
          navigate(`/business/${businessData.id}/dashboard`);
          return;
        }


        // Check if user is staff
        const { data: staffData } = await supabase
          .from('business_staff')
          .select('id, business_id')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();
        if (staffData) {
          console.log('Staff account detected, redirecting to business dashboard');
          navigate(`/business/${staffData.business_id}/dashboard`);
          return;
        }

        // Check if user is an influencer
        const {
          data: influencerData
        } = await supabase.from('influencers').select('id').eq('user_id', user.id).maybeSingle();
        console.log('Influencer check:', influencerData);
        if (influencerData) {
          console.log('Redirecting to businesses page');
          navigate('/businesses');
          return;
        }

        // No Viralist profile exists for this authenticated user.
        const googleIntent = getGoogleOAuthIntent();
        const savedUserType = getGoogleOAuthAccountType();
        console.log('No profile found, saved user type:', savedUserType, 'intent:', googleIntent);

        if (googleIntent === 'sign_in' || !savedUserType) {
          // Never onboard automatically and never default to Influencer.
          await discardOrphanSession();
          navigate('/auth?tab=signup&reason=no_account', { replace: true });
          return;
        }


        clearGoogleOAuthIntent();
        localStorage.removeItem('signupUserType');
        if (savedUserType === 'business') {
          navigate('/business-signup');
        } else {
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

  // Check if email is admin email
  const checkIfAdminEmail = (email: string) => {
    const isAdmin = email === 'viralist.llc@gmail.com';
    setIsAdminLogin(isAdmin);
    return isAdmin;
  };
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Check if this is admin login
    if (checkIfAdminEmail(signInData.email)) {
      try {
        // Verify password first; do not proceed to OTP if incorrect
        localStorage.setItem('admin_verification_in_progress', '1');
        const { error: pwdError } = await supabase.auth.signInWithPassword({
          email: signInData.email,
          password: signInData.password
        });
        if (pwdError) {
          localStorage.removeItem('admin_verification_in_progress');
          setError('Password incorrect. Please check your password or use "Forgot Password" to reset it.');
          setLoading(false);
          return;
        }

        // Immediately sign out to enforce OTP verification
        await supabase.auth.signOut({ scope: 'local' });

        // Generate verification code
        const { data: verificationCode, error: codeError } = await supabase.rpc('generate_admin_verification_code', {
          admin_email: signInData.email
        });
        if (codeError) {
          setError('Failed to generate verification code. Please try again.');
          setLoading(false);
          return;
        }

        // Send verification email via Supabase invoke for reliable CORS/logging
        const { error: sendErr } = await supabase.functions.invoke('send-admin-verification-email', {
          body: { email: signInData.email, verificationCode }
        });
        if (sendErr) {
          throw new Error(sendErr.message || 'Failed to send verification email');
        }
        setAwaitingVerification(true);
        setSuccess('Verification code sent to your email. Please check your inbox.');
      } catch (error: any) {
        console.error('Admin sign in error:', error);
        localStorage.removeItem('admin_verification_in_progress');
        setError(error.message || 'Failed to send verification code');
      }
    } else {
      // Set flag before sign-in to prevent race condition
      localStorage.setItem('business_verification_check', '1');
      console.log('Starting regular login for:', signInData.email);
      // Clear any stale business 2FA flags
      localStorage.removeItem('business_verification_in_progress');
      localStorage.removeItem('business_verification_email');
      
      // Verify password first
      const { error } = await supabase.auth.signInWithPassword({
        email: signInData.email,
        password: signInData.password
      });
      if (error) {
        console.error('Login error:', error);
        localStorage.removeItem('business_verification_check');
        setError(error.message);
        setLoading(false);
        return;
      }

      console.log('Password verification successful');

      // Determine if this user is a business
      const { data: userData } = await supabase.auth.getUser();
      const currentUserId = userData.user?.id;
      console.log('Current user ID:', currentUserId);

      if (currentUserId) {
        const { data: businessRows } = await supabase
          .from('businesses')
          .select('id')
          .eq('user_id', currentUserId)
          .limit(1);
        const businessData = businessRows && businessRows[0];

        console.log('Business data check:', businessData);

        if (businessData) {
          // Start business 2FA flow
          console.log('Business account detected, starting 2FA');
          localStorage.setItem('business_verification_in_progress', '1');
          localStorage.setItem('business_verification_email', signInData.email.trim().toLowerCase());
          // Persist password temporarily for post-OTP login (session-only)
          sessionStorage.setItem('business_pending_password', signInData.password);
          localStorage.removeItem('business_verification_check');
          await supabase.auth.signOut({ scope: 'local' });

          // Generate verification code (reuse admin code generator)
          const { data: businessCode, error: codeErr } = await supabase.rpc('generate_admin_verification_code', {
            admin_email: signInData.email.trim().toLowerCase()
          });
          if (codeErr) {
            localStorage.removeItem('business_verification_in_progress');
            setError('Failed to generate verification code. Please try again.');
            setLoading(false);
            return;
          }

          // Send verification email via Supabase invoke (more reliable than fetch)
          const { error: sendErr } = await supabase.functions.invoke('send-business-login-code', {
            body: { email: signInData.email, verificationCode: businessCode }
          });
          if (sendErr) {
            localStorage.removeItem('business_verification_in_progress');
            setError(sendErr.message || 'Failed to send verification email. Please try again.');
            setLoading(false);
            return;
          }

          setAwaitingBusinessVerification(true);
          setSuccess('We sent a verification code to your email.');
          setLoading(false);
          return;
        } else {
          // Not a business, clear the check flag
          console.log('Not a business account, login complete');
          localStorage.removeItem('business_verification_check');
        }
      }

      // Regular user (influencer) login completes here; redirect will occur via auth listener
      console.log('Regular login complete, waiting for redirect');
      localStorage.removeItem('business_verification_check');
      setLoading(false);
    }
    setLoading(false);
  };
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Verify the code
      const {
        data: result,
        error: verifyError
      } = await supabase.rpc('verify_admin_code_enhanced', {
        admin_email: signInData.email.trim().toLowerCase(),
        submitted_code: verificationCode.replace(/\s|-/g, '')
      });
      if (verifyError) {
        throw verifyError;
      }
      const typedResult = result as {
        valid: boolean;
        error: string | null;
      };
      if (typedResult.valid) {
        // Mark OTP as verified and proceed to sign in
        localStorage.setItem('admin_otp_verified', '1');
        localStorage.removeItem('admin_verification_in_progress');

        const { error: finalLoginError } = await signIn(signInData.email, signInData.password);
        if (finalLoginError) {
          const msg = finalLoginError.message?.includes('Invalid login credentials') 
            ? 'Password incorrect. Please check your password or use "Forgot Password" to reset it.'
            : finalLoginError.message || 'Failed to complete login. Please try again.';
          setError(msg);
          setLoading(false);
          return;
        }
        setSuccess('Verification successful! Redirecting to admin panel...');
        // Redirect will be handled by useEffect once session is active
      } else {
        setError(typedResult.error || 'Invalid verification code');
      }
    } catch (error: any) {
      console.error('Verification error:', error);
      setError('Verification failed. Please try again.');
    }
    setLoading(false);
  };
  const handleVerifyBusinessCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const storedEmail = localStorage.getItem('business_verification_email');
      const emailToUse = storedEmail || signInData.email;
      
      if (!emailToUse) {
        setError('Session expired. Please sign in again.');
        setAwaitingBusinessVerification(false);
        setLoading(false);
        return;
      }
      
      console.log('Verifying business code for email:', emailToUse);
      
      const { data: result, error: verifyErr } = await supabase.rpc('verify_admin_code_enhanced', {
        admin_email: emailToUse.trim().toLowerCase(),
        submitted_code: verificationCode.replace(/\s|-/g, '')
      });
      if (verifyErr) {
        console.error('Verification RPC error:', verifyErr);
        throw verifyErr;
      }
      const typed = result as { valid: boolean; error: string | null };
      if (!typed.valid) {
        setError(typed.error || 'Invalid verification code');
        setLoading(false);
        return;
      }
      
      localStorage.removeItem('business_verification_in_progress');
      localStorage.removeItem('business_verification_email');
      
      // Sign in now that code is verified
      const pendingPassword = sessionStorage.getItem('business_pending_password') || signInData.password;
      if (!pendingPassword) {
        setError('Session expired. Please sign in again.');
        setLoading(false);
        return;
      }
      sessionStorage.removeItem('business_pending_password');
      
      const { error: finalErr } = await signIn(emailToUse, pendingPassword);
      if (finalErr) {
        setError(finalErr.message || 'Failed to complete login');
        setLoading(false);
        return;
      }
      setSuccess('Verification successful! Logging you in...');
      setAwaitingBusinessVerification(false);
    } catch (err: any) {
      console.error('Business verification failed:', err);
      setError(err.message || 'Verification failed. Please try again.');
    }
    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountType) {
      setError('Please choose whether you are joining as an Influencer or Business.');
      return;
    }
    setLoading(true);
    setError('');

    // Save user type and onboarding step to localStorage before signup
    localStorage.setItem('signupUserType', accountType);
    localStorage.setItem('signupStep', 'step1');


    // Both business and influencer accounts use the same Supabase confirmation email flow
    const { error } = await signUp(signUpData.email, signUpData.password);
    if (error) {
      // Handle "User already registered" error with helpful message
      if (error.message?.includes('already registered') || error.message?.includes('already been registered')) {
        setError('This email is already registered. Please sign in instead or use "Forgot Password" if needed.');
      } else {
        setError(error.message);
      }
      localStorage.removeItem('signupUserType');
      localStorage.removeItem('signupStep');
    } else {
      setError('');
      const successMessage = 'Please check your email to confirm your account! The link will expire in 1 hour.';
      setSuccess(successMessage);
      toast({
        title: "Check your email!",
        description: successMessage,
        duration: 6000,
      });
    }
    setLoading(false);
  };
  const handleGoogleAuth = async (mode: 'sign_in' | 'sign_up') => {
    setError('');
    setSuccess('');
    const selectedAccountType = accountType;
    if (mode === 'sign_up' && !selectedAccountType) {
      setError('Please choose whether you are joining as an Influencer or Business.');
      return;
    }
    setGoogleLoading(true);
    // Clear stale email/password 2FA flags so Google flow isn't blocked
    localStorage.removeItem('business_verification_in_progress');
    localStorage.removeItem('business_verification_email');
    localStorage.removeItem('business_verification_check');
    const { error } = await signInWithGoogle(mode === 'sign_up' ? selectedAccountType : undefined, mode);
    if (error) {
      setError(error.message || 'Google sign-in failed. Please try again.');
      setGoogleLoading(false);
    }
  };

  return <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
      {activeTab === 'signin' && (
  <div className="text-center mb-8">
    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">
      Welcome to Viralist
    </h1>

    <p className="text-gray-600">
      Start as an influencer and earn rewards
    </p>
  </div>
)}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="signin" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">Sign In</TabsTrigger>
            <TabsTrigger value="signup" onClick={() => trackLandingToSignupIntent({ intent: accountType || 'unknown', source: 'auth_tab_click' })} className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">Sign Up</TabsTrigger>

          </TabsList>
          
          {/* Verification flows or regular signin */}
          <TabsContent value="signin">
            {awaitingBusinessVerification ? (
              // Business verification form
              <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-600" />
                    Business Verification Required
                  </CardTitle>
                  <CardDescription>
                    Enter the 6-digit code sent to your business email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleVerifyBusinessCode} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="verification-code">Verification Code</Label>
                      <Input id="verification-code" type="text" placeholder="000000" value={verificationCode} onChange={e => setVerificationCode(e.target.value)} maxLength={6} className="text-center text-lg font-mono tracking-widest" required />
                    </div>
                    {error && <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>}
                    {success && <Alert className="border-green-200 bg-green-50">
                        <AlertDescription className="text-green-800">{success}</AlertDescription>
                      </Alert>}
                    <div className="flex gap-2">
                      <Button type="submit" size="lg" className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full" disabled={loading || verificationCode.length !== 6}>
                        {loading ? 'Verifying...' : 'Verify & Continue'}
                      </Button>
                      <Button type="button" variant="outline" size="lg" onClick={() => {
                        setAwaitingBusinessVerification(false);
                        setVerificationCode('');
                        setError('');
                        setSuccess('');
                      }} className="px-4 py-4">
                        Back
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : awaitingVerification && isAdminLogin ? (
              // Admin verification form
              <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-orange-600" />
                    Admin Verification Required
                  </CardTitle>
                  <CardDescription>
                    Enter the 6-digit code sent to your email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleVerifyCode} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="verification-code">Verification Code</Label>
                      <Input id="verification-code" type="text" placeholder="000000" value={verificationCode} onChange={e => setVerificationCode(e.target.value)} maxLength={6} className="text-center text-lg font-mono tracking-widest" required />
                    </div>
                    {error && <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>}
                    {success && <Alert className="border-green-200 bg-green-50">
                        <AlertDescription className="text-green-800">{success}</AlertDescription>
                      </Alert>}
                    <div className="flex gap-2">
                      <Button type="submit" size="lg" className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full" disabled={loading || verificationCode.length !== 6}>
                        {loading ? 'Verifying...' : 'Verify & Access Admin'}
                      </Button>
                      <Button type="button" variant="outline" size="lg" onClick={() => {
                        setAwaitingVerification(false);
                        setVerificationCode('');
                        setError('');
                        setSuccess('');
                      }} className="px-4 py-4">
                        Back
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : (
              // Regular signin form
              <Card>
                <CardHeader>
                  <CardTitle>Sign In</CardTitle>
                  <CardDescription>
                    Enter your credentials to access your account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <GoogleSignInButton onClick={() => handleGoogleAuth('sign_in')} loading={googleLoading} label="Sign in with Google" />


                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email</Label>
                      <Input id="signin-email" type="email" value={signInData.email} onChange={e => {
                        setSignInData({
                          ...signInData,
                          email: e.target.value
                        });
                        checkIfAdminEmail(e.target.value);
                      }} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Password</Label>
                      <div className="relative">
                        <Input id="signin-password" type={showSignInPassword ? "text" : "password"} value={signInData.password} onChange={e => setSignInData({
                          ...signInData,
                          password: e.target.value
                        })} required className="pr-10" />
                        <button
                          type="button"
                          onClick={() => setShowSignInPassword(!showSignInPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label={showSignInPassword ? "Hide password" : "Show password"}
                        >
                          {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    {(error || success) && <>
                      {error && <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>}
                      {success && <Alert className="border-green-200 bg-green-50">
                        <AlertDescription className="text-green-800">{success}</AlertDescription>
                      </Alert>}
                    </>}
                    <div className="flex justify-end mb-4">
                      <Link to="/forgot-password" className="text-sm text-[#ec4899] hover:underline transition-all duration-200">
                        Forgot Password?
                      </Link>
                    </div>
                    <Button type="submit" size="lg" className={`w-full ${isAdminLogin ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600' : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'} text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full`} disabled={loading}>
                      {loading ? isAdminLogin ? 'Sending Code...' : 'Signing In...' : isAdminLogin ? 'Send Verification Code' : 'Sign In'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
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
  value={accountType ?? ''}
  onValueChange={value => {
    setAccountType(value as 'influencer' | 'business');
    setError('');
  }}
  className="flex flex-col space-y-3"
>
  {/* Influencer */}
  <label
    htmlFor="influencer"
    className={`flex items-center space-x-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
      accountType === 'influencer'
        ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 border-transparent shadow-md'
        : 'bg-white border-gray-200 hover:bg-gray-50'
    }`}
  >
    <RadioGroupItem value="influencer" id="influencer" />

    <div className="flex items-center space-x-3">
      <User
        className={`w-5 h-5 ${
          accountType === 'influencer'
            ? 'text-white'
            : 'text-pink-600'
        }`}
      />

      <div>
        <span
          className={`font-semibold ${
            accountType === 'influencer'
              ? 'text-white'
              : 'text-gray-900'
          }`}
        >
          Influencer
        </span>

        <p
          className={`text-sm ${
            accountType === 'influencer'
              ? 'text-white/90'
              : 'text-gray-500'
          }`}
        >
          Connect with businesses and earn rewards
        </p>
      </div>
    </div>
  </label>

  {/* Business */}
  <label
    htmlFor="business"
    className={`flex items-center space-x-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
      accountType === 'business'
        ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 border-transparent shadow-md'
        : 'bg-white border-gray-200 hover:bg-gray-50'
    }`}
  >
    <RadioGroupItem value="business" id="business" />

    <div className="flex items-center space-x-3">
      <Building2
        className={`w-5 h-5 ${
          accountType === 'business'
            ? 'text-white'
            : 'text-blue-600'
        }`}
      />

      <div>
        <span
          className={`font-semibold ${
            accountType === 'business'
              ? 'text-white'
              : 'text-gray-900'
          }`}
        >
          Business
        </span>

        <p
          className={`text-sm ${
            accountType === 'business'
              ? 'text-white/90'
              : 'text-gray-500'
          }`}
        >
          Find influencers to promote your business
        </p>
      </div>
    </div>
  </label>
</RadioGroup> 
                  </div>

                  <GoogleSignInButton onClick={() => handleGoogleAuth('sign_up')} loading={googleLoading} disabled={!accountType} />
                  {!accountType && (
                    <p className="-mt-2 text-xs text-muted-foreground text-center">
                      Please choose whether you are joining as an Influencer or Business.
                    </p>
                  )}




                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input id="signup-email" type="email" value={signUpData.email} onChange={e => setSignUpData({
                    ...signUpData,
                    email: e.target.value
                  })} required />
                    
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input id="signup-password" type={showSignUpPassword ? "text" : "password"} value={signUpData.password} onChange={e => setSignUpData({
                        ...signUpData,
                        password: e.target.value
                      })} required className="pr-10" />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showSignUpPassword ? "Hide password" : "Show password"}
                      >
                        {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {(error || success) && <>
                    {error && <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>}
                    {success && <Alert className="border-green-200 bg-green-50">
                      <AlertDescription className="text-green-800">{success}</AlertDescription>
                    </Alert>}
                  </>}
                  <Button type="submit" size="lg" className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full disabled:opacity-60" disabled={loading || !accountType}>
                    {loading ? 'Creating Account...' : !accountType ? 'Create Account' : `Create ${accountType === 'business' ? 'Business' : 'Influencer'} Account`}
                  </Button>

                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>;
};
export default Auth;