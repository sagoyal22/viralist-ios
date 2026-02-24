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
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [influencer, setInfluencer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const refreshStatus = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setInfluencer(data);
      
      if (data.verification_status === 'approved') {
        toast({
          title: "Verification Approved!",
          description: "Your account has been verified. You can now access all features!",
        });
        navigate('/businesses');
      } else {
        toast({
          title: "Status Updated",
          description: "Your verification status has been refreshed.",
        });
      }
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

  const meetsBasicRequirements = influencer?.instagram_handle && 
    hasBasicRequirements(influencer.instagram_handle, influencer.follower_count || 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Account Verification</h1>
          <p className="text-gray-600">Your application is being reviewed</p>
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
                  <span className="font-medium">Instagram Handle Provided</span>
                </div>
                {influencer?.instagram_handle ? (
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
                    {influencer.pending_reason || "Your application is under manual review. Please ensure you follow @viralist.live on Instagram. Our team will verify your account and notify you once approved."}
                  </p>
                </div>
                <Button
                  onClick={refreshStatus}
                  size="lg"
                  className="w-full border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
                >
                  Check Status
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

            {influencer?.verification_status === 'rejected' && (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-red-800 text-sm">
                    {influencer.pending_reason || "Your application was not approved. Please ensure you follow @viralist.live on Instagram and have at least 100 followers, then contact support."}
                  </p>
                </div>
                <Button
                  onClick={refreshStatus}
                  size="lg"
                  className="w-full border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
                >
                  Check Status Again
                </Button>
              </div>
            )}

            {influencer?.verification_status === 'approved' && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-green-800 text-sm">🎉 Congratulations! Your account has been verified by our team.</p>
                </div>
                <Button
                  onClick={() => navigate('/businesses')}
                  size="lg"
                  className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium px-8 py-4 transition-opacity"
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
