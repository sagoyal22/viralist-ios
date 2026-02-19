import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';

const passwordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

const StaffSetup = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const token = searchParams.get('token');

  const [staffRecord, setStaffRecord] = useState<any>(null);
  const [businessName, setBusinessName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) { setError('Invalid invite link.'); setLoading(false); return; }
    fetchInvite();
  }, [token]);

  const fetchInvite = async () => {
    try {
      const { data, error: fetchErr } = await supabase
        .from('business_staff')
        .select('*, businesses(business_name)')
        .eq('invite_token', token!)
        .eq('status', 'invited')
        .single();

      if (fetchErr || !data) {
        setError('This invite link is invalid or has already been used.');
        return;
      }
      setStaffRecord(data);
      setBusinessName((data as any).businesses?.business_name || 'Unknown Business');
    } catch (err) {
      setError('Failed to load invite details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = passwordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      toast({ title: "Validation Error", description: parsed.error.errors[0].message, variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      // Create the auth account
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: staffRecord.email,
        password,
        options: {
          data: { user_type: 'staff', staff_token: token },
        },
      });

      if (signUpErr) {
        // If user already exists, try to sign in
        if (signUpErr.message.includes('already registered')) {
          const { error: signInErr } = await supabase.auth.signInWithPassword({
            email: staffRecord.email,
            password,
          });
          if (signInErr) throw signInErr;
        } else {
          throw signUpErr;
        }
      }

      // Get the user id from either signup or current session
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        // If email confirmation is required, show message
        toast({
          title: "Check Your Email",
          description: "Please confirm your email address, then sign in at viralist.live/auth",
        });
        navigate('/auth');
        return;
      }

      // Activate the staff record using security definer function
      const { data: activationResult, error: activationErr } = await supabase
        .rpc('activate_staff_account', { 
          p_invite_token: token!, 
          p_user_id: user.id 
        });

      if (activationErr) throw activationErr;
      const result = activationResult as any;
      if (!result?.success) throw new Error(result?.error || 'Failed to activate staff account');

      toast({ title: "Account Created!", description: `Welcome to ${businessName}` });
      navigate(`/staff/redeem`);
    } catch (error: any) {
      console.error('Setup error:', error);
      toast({ title: "Error", description: error.message || "Failed to create account.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center px-6">
        <Card className="w-full max-w-md rounded-2xl">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-red-400" />
            <h2 className="text-xl font-bold mb-2">Invalid Invite</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => navigate('/auth')} className="rounded-full">Go to Sign In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center px-6">
      <Card className="w-full max-w-md rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center mx-auto mb-3">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Set Up Your Staff Account</CardTitle>
          <p className="text-gray-600 mt-2">
            You've been invited to join <strong>{businessName}</strong>
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={staffRecord.email} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Create Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm Password</Label>
              <Input
                id="confirm"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={submitting || !password || !confirmPassword}
              className="w-full h-12 rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffSetup;
