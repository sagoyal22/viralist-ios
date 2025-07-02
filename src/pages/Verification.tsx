
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, User, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Verification = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [influencer, setInfluencer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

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
      }
      setLoading(false);
    };

    fetchInfluencer();
  }, [user]);

  const simulateVerification = async () => {
    setVerifying(true);
    
    // Simulate verification process (2 seconds delay)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock verification logic based on follower count
    const isVerified = influencer.follower_count >= 500; // Minimum 500 followers
    const status = isVerified ? 'approved' : 'rejected';
    const reason = isVerified ? null : 'Minimum follower count requirement not met (500+ required)';

    try {
      const { error } = await supabase
        .from('influencers')
        .update({ 
          verification_status: status,
          is_verified: isVerified,
          pending_reason: reason
        })
        .eq('user_id', user!.id);

      if (error) throw error;

      setInfluencer({ ...influencer, verification_status: status, is_verified: isVerified, pending_reason: reason });

      toast({
        title: isVerified ? "Verification Successful!" : "Verification Failed",
        description: isVerified 
          ? "Your account has been verified. You can now access tasks!" 
          : "Please increase your follower count and try again.",
        variant: isVerified ? "default" : "destructive"
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setVerifying(false);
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
          <p className="text-gray-600">Let's verify your influencer status</p>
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
              We review your profile to ensure you meet our influencer requirements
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
                  <Users className="w-5 h-5 text-gray-600" />
                  <span className="font-medium">Follower Count: {influencer?.follower_count?.toLocaleString()}</span>
                </div>
                {influencer?.follower_count >= 500 ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>
            </div>

            {influencer?.verification_status === 'pending' && (
              <Button
                onClick={simulateVerification}
                disabled={verifying}
                className="w-full bg-gradient-primary hover:opacity-90"
              >
                {verifying ? 'Verifying Account...' : 'Start Verification'}
              </Button>
            )}

            {influencer?.verification_status === 'rejected' && (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-red-800 text-sm">{influencer.pending_reason}</p>
                </div>
                <Button
                  onClick={simulateVerification}
                  disabled={verifying}
                  className="w-full"
                  variant="outline"
                >
                  {verifying ? 'Re-verifying...' : 'Try Again'}
                </Button>
              </div>
            )}

            {influencer?.verification_status === 'approved' && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-green-800 text-sm">🎉 Congratulations! Your account has been verified.</p>
                </div>
                <Button
                  onClick={() => navigate('/businesses')}
                  className="w-full bg-gradient-primary hover:opacity-90"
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
