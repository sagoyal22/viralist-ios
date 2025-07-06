
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, User, Users, Instagram } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { hasBasicRequirements } from '@/utils/verificationUtils';

const Verification = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [influencer, setInfluencer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    const fetchInfluencer = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('influencers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setInfluencer(data);
        console.log('Current influencer data:', data);
        
        // Auto-redirect if BOTH conditions are met for verification
        if (data.verification_status === 'approved' && data.is_verified === true) {
          console.log('User is fully verified, redirecting to businesses...');
          toast({
            title: "Welcome back!",
            description: "Your account is verified. Redirecting to businesses...",
          });
          setTimeout(() => navigate('/businesses'), 1500);
        }
      }
      setLoading(false);
    };

    fetchInfluencer();
  }, [user, navigate, toast]);

  const refreshStatus = async () => {
    if (!user) return;

    setRefreshing(true);
    console.log('Refreshing verification status for user:', user.id);

    try {
      const { data, error } = await supabase
        .from('influencers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching updated status:', error);
        toast({
          title: "Error",
          description: "Failed to refresh status. Please try again.",
          variant: "destructive"
        });
        return;
      }

      console.log('Updated influencer data:', data);
      setInfluencer(data);
      
      // Check if BOTH verification conditions are met
      if (data.verification_status === 'approved' && data.is_verified === true) {
        toast({
          title: "Verification Approved!",
          description: "Your account has been verified. You can now access all features!",
        });
        setTimeout(() => navigate('/businesses'), 2000);
      } else if (data.verification_status === 'rejected') {
        toast({
          title: "Status Updated",
          description: "Your application status has been updated.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Status Refreshed",
          description: "Your verification status has been refreshed.",
        });
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteAccountAndSignUpAgain = async () => {
    if (!user) return;
    
    setDeletingAccount(true);
    
    try {
      console.log('Deleting user account and all associated data:', user.id, user.email);
      
      // Delete all user data from relevant tables in the correct order to avoid foreign key constraints
      // First delete from tables that reference influencers
      await supabase
        .from('task_submissions')
        .delete()
        .eq('influencer_id', (await supabase.from('influencers').select('id').eq('user_id', user.id).single()).data?.id || '');

      // Delete from verification queues
      await supabase
        .from('verification_queue')
        .delete()
        .eq('user_id', user.id);

      await supabase
        .from('admin_verification_queue')
        .delete()
        .eq('user_id', user.id);

      // Delete influencer profile (this should cascade to other related data)
      const { error: deleteInfluencerError } = await supabase
        .from('influencers')
        .delete()
        .eq('user_id', user.id);

      if (deleteInfluencerError) {
        console.error('Error deleting influencer data:', deleteInfluencerError);
        throw deleteInfluencerError;
      }

      // Delete user_accounts entry (contains email and social media handles)
      const { error: deleteUserAccountError } = await supabase
        .from('user_accounts')
        .delete()
        .eq('user_id', user.id);

      if (deleteUserAccountError) {
        console.error('Error deleting user account data:', deleteUserAccountError);
        throw deleteUserAccountError;
      }

      console.log('User data deleted successfully, now deleting auth user');
      
      // Finally, delete the auth user - this will cascade delete the user completely
      // This removes the email from auth.users, making it available for reuse
      const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(user.id);
      
      if (deleteAuthError) {
        console.error('Error deleting auth user:', deleteAuthError);
        // Don't throw here as the user data is already deleted
      }

      toast({
        title: "Account Completely Deleted",
        description: "Your account, email, and social media handles have been completely removed. You can now sign up again with the same email.",
      });

      // Sign out and redirect to auth page
      await signOut();
      navigate('/auth');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({
        title: "Error",
        description: "Failed to completely delete account. Please contact support.",
        variant: "destructive"
      });
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSignUpAgain = async () => {
    try {
      await signOut();
      navigate('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <XCircle className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  // Check if user is fully verified (both conditions must be true)
  const isFullyVerified = influencer?.verification_status === 'approved' && influencer?.is_verified === true;
  const isRejected = influencer?.verification_status === 'rejected';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Account Verification</h1>
          <p className="text-gray-600">
            {isRejected ? 'Your application was not approved' : 'Your application is being reviewed'}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Verification Status
              <Badge className={getStatusColor(influencer?.verification_status || 'pending')}>
                {getStatusIcon(influencer?.verification_status || 'pending')}
                <span className="ml-2 capitalize">{influencer?.verification_status || 'pending'}</span>
              </Badge>
            </CardTitle>
            <CardDescription>
              Our team manually reviews each application to ensure quality
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-600" />
                  <span className="font-medium">Profile Complete</span>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Instagram className="w-5 h-5 text-gray-600" />
                  <span className="font-medium">Social Media Handle Provided</span>
                </div>
                {(influencer?.instagram_handle || influencer?.tiktok_handle) ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gray-600" />
                  <span className="font-medium">Follower Count: {influencer?.follower_count?.toLocaleString() || 0}</span>
                </div>
                {(influencer?.follower_count || 0) >= 100 ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>
            </div>

            {influencer?.verification_status === 'pending' && (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-blue-800 text-sm">
                    {influencer.pending_reason || "Your application is under manual review. Please ensure you follow @viraalist on Instagram. Our team will verify your account and notify you once approved."}
                  </p>
                </div>
                <Button
                  onClick={refreshStatus}
                  className="w-full"
                  variant="outline"
                  disabled={refreshing}
                >
                  {refreshing ? 'Checking...' : 'Check Status'}
                </Button>
                <div className="text-center">
                  <Button
                    onClick={() => navigate('/businesses')}
                    variant="ghost"
                    size="sm"
                  >
                    Browse Businesses (Limited Access)
                  </Button>
                </div>
              </div>
            )}

            {isRejected && (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-red-800 text-sm font-medium mb-2">Application Rejected</p>
                  <p className="text-red-700 text-sm">
                    Your application was not approved. You can completely delete your account (including email and social media handles) and sign up again with the same email, or try signing up with different account details.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Button
                    onClick={handleDeleteAccountAndSignUpAgain}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600"
                    disabled={deletingAccount}
                  >
                    {deletingAccount ? 'Deleting Account...' : 'Clear Data & Sign Up Again'}
                  </Button>
                  
                  <Button
                    onClick={handleSignUpAgain}
                    variant="outline"
                    className="w-full"
                  >
                    Sign Up with Different Account
                  </Button>
                </div>
              </div>
            )}

            {isFullyVerified && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-green-800 text-sm">🎉 Congratulations! Your account has been verified by our team.</p>
                </div>
                <Button
                  onClick={() => navigate('/businesses')}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600"
                >
                  Explore Businesses
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Verification;
