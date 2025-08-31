import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage('Check your email for a password reset link!');
      setEmail('');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-[600px] mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Forgot Your Password?</h1>
          <p className="text-black/60">
            Enter your email address and we'll send you a reset link
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-black mb-2">Reset Password</h2>
            {!message && (
              <p className="text-sm text-black/60">
                We'll send you an email with instructions to reset your password
              </p>
            )}
          </div>

          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-black">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                required
                className="rounded-lg border border-black/10 px-3 py-2 w-full focus:ring-2 focus:ring-black/20 focus-visible:outline-none"
                aria-describedby={error ? "email-error" : message ? "email-success" : "email-helper"}
              />
              {error && (
                <p id="email-error" className="text-sm text-red-600" aria-live="assertive">
                  {error}
                </p>
              )}
            </div>

            {message && (
              <div className="rounded-xl border border-black/10 bg-black/5 p-4 text-sm">
                <p className="text-black/80">
                  <strong>Check your inbox.</strong> If an account exists for that email, you'll receive a link to reset your password.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-semibold rounded-full px-6 py-3 hover:-translate-y-0.5 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>

            <div className="text-center pt-4">
              <Link 
                to="/auth" 
                className="text-sm text-black/60 hover:text-black hover:underline transition-all duration-200 focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:outline-none"
              >
                Back to Sign In
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;