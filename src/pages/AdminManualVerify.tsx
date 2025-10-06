import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mail, CheckCircle } from 'lucide-react';

export default function AdminManualVerify() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVerifyUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('manual-verify-user', {
        body: { email: email.trim() }
      });

      if (error) {
        console.error('Error verifying user:', error);
        toast.error(error.message || 'Failed to verify user');
        return;
      }

      if (data?.success) {
        toast.success(data.message || `User ${email} verified successfully`);
        setEmail('');
      } else {
        toast.error(data?.error || 'Failed to verify user');
      }
    } catch (error: any) {
      console.error('Error calling manual-verify-user function:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Manual User Verification
            </CardTitle>
            <CardDescription>
              Manually verify users who cannot receive confirmation emails (e.g., .edu domains with strict spam filters)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerifyUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">User Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@wisc.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
                <p className="text-sm text-muted-foreground">
                  Enter the email address of the user who needs manual verification
                </p>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>Verifying...</>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Verify User
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-sm text-blue-900 mb-2">When to use this tool:</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>User signed up but didn't receive confirmation email</li>
                <li>Email provider (like .edu domains) blocks confirmation emails</li>
                <li>User checked spam/junk folders with no results</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
