import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

const AuthConfirm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'confirming' | 'success' | 'error'>('confirming');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const confirmSignup = async () => {
      const token = searchParams.get('token');
      const type = searchParams.get('type');
      
      if (!token || !type) {
        setStatus('error');
        setErrorMessage('Invalid confirmation link. Please try signing up again.');
        return;
      }

      try {
        // Verify the email confirmation token
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: type as any
        });

        if (error) {
          console.error('Confirmation error:', error);
          setStatus('error');
          setErrorMessage(error.message || 'Failed to confirm your account. Please try again.');
          return;
        }

        if (data.user) {
          console.log('Email confirmed successfully for user:', data.user.id);
          setStatus('success');
          
          // After success, redirect to onboarding
          setTimeout(() => {
            navigate('/onboarding');
          }, 2000);
        }
      } catch (error: any) {
        console.error('Unexpected error during confirmation:', error);
        setStatus('error');
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
    };

    // Only run confirmation if we have the required params and no user yet
    const token = searchParams.get('token');
    const type = searchParams.get('type');
    
    if (token && type && !user) {
      confirmSignup();
    } else if (user) {
      // User is already authenticated, show success and redirect
      setStatus('success');
      setTimeout(() => {
        navigate('/onboarding');
      }, 1000);
    }
  }, [searchParams, navigate, user]);

  const handleContinue = () => {
    navigate('/onboarding');
  };

  const handleBackToAuth = () => {
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="rounded-2xl shadow-xl p-8 text-center">
          {/* Viralist Brand */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-500 to-orange-500 bg-clip-text text-transparent">
              Viralist
            </h1>
          </div>

          {status === 'confirming' && (
            <>
              <div className="mb-6">
                <Loader2 className="w-16 h-16 text-primary mx-auto animate-spin" />
              </div>
              <CardTitle className="text-2xl font-bold text-card-foreground mb-4">
                Confirming your account...
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Please wait while we verify your email address.
              </CardDescription>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mb-6">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              </div>
              <CardTitle className="text-2xl font-bold text-card-foreground mb-4">
                Email confirmed! ✨
              </CardTitle>
              <CardDescription className="text-muted-foreground mb-6">
                Your account has been successfully verified. We're redirecting you to complete your profile setup.
              </CardDescription>
              <Button 
                onClick={handleContinue}
                className="w-full bg-gradient-to-r from-primary via-purple-500 to-orange-500 hover:opacity-90 text-white font-semibold"
              >
                Continue Setup
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mb-6">
                <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
              </div>
              <CardTitle className="text-2xl font-bold text-card-foreground mb-4">
                Confirmation failed
              </CardTitle>
              <Alert className="mb-6">
                <AlertDescription>
                  {errorMessage}
                </AlertDescription>
              </Alert>
              <div className="space-y-3">
                <Button 
                  onClick={handleBackToAuth}
                  className="w-full bg-gradient-to-r from-primary via-purple-500 to-orange-500 hover:opacity-90 text-white font-semibold"
                >
                  Back to Sign Up
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/help'}
                  className="w-full"
                >
                  Get Help
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AuthConfirm;