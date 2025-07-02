
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, Instagram, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PendingVerification = () => {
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
        
        // If already verified, redirect to businesses
        if (data.verification_status === 'approved') {
          navigate('/businesses');
        }
      }
      setLoading(false);
    };

    fetchInfluencer();
  }, [user, navigate]);

  const checkVerificationStatus = async () => {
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
          description: "Your account has been verified. Welcome to Viralist!",
        });
        navigate('/businesses');
      } else {
        toast({
          title: "Status Updated",
          description: "Your verification is still pending. We'll notify you once approved.",
        });
      }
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
          <h1 className="text-3xl font-bold text-gradient mb-2">Verification Pending</h1>
          <p className="text-gray-600">Your application is being reviewed</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Verification Status
              <Badge className="bg-yellow-100 text-yellow-800">
                <Clock className="w-4 h-4 mr-1" />
                Pending
              </Badge>
            </CardTitle>
            <CardDescription>
              Your unique Viral Username: <strong>@{influencer?.viral_username}</strong>
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Profile Created</span>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Instagram className="w-5 h-5 text-pink-600" />
                  <span className="font-medium">Follow @Viralist Required</span>
                </div>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">Manual Review</span>
                </div>
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-800 text-sm">
                🎉 <strong>Next Steps:</strong><br/>
                1. Follow @Viralist on Instagram<br/>
                2. Our team will verify your account manually<br/>
                3. You'll be notified once approved!
              </p>
            </div>

            <div className="space-y-2">
              <Button
                onClick={checkVerificationStatus}
                className="w-full"
                variant="outline"
              >
                Check Status
              </Button>
              <Button
                onClick={() => navigate('/businesses')}
                variant="ghost"
                size="sm"
                className="w-full"
              >
                Browse Businesses (Limited Access)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PendingVerification;
