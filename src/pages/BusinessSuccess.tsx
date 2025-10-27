
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, Download, Share2, ArrowRight, CheckCircle } from 'lucide-react';

const BusinessSuccess = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchBusiness = async () => {
      let query = supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id);

      // If businessId is provided in URL, use it, otherwise just get user's business
      if (businessId) {
        query = query.eq('id', businessId);
      }

      const { data, error } = await query.single();

      if (data) {
        setBusiness(data);
      } else if (error) {
        console.error('Error fetching business:', error);
      }
      setLoading(false);
    };

    fetchBusiness();
  }, [businessId, user, navigate]);

  const qrCodeUrl = `https://viralist.live/qr/${businessId}`;
  const publicPageUrl = qrCodeUrl;

  const handleDownloadQR = () => {
    // In a real implementation, this would generate and download a QR code
    const link = document.createElement('a');
    link.href = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(publicPageUrl)}`;
    link.download = `${business?.business_name || 'business'}-qr-code.png`;
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gradient mb-4">
            Welcome to Viralist! 🎉
          </h1>
          <p className="text-xl text-gray-600">
            Your business <strong>{business?.business_name}</strong> is now live and ready to work with influencers
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* QR Code Card */}
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-2">
                <QrCode className="w-6 h-6" />
                <span>Your Business QR Code</span>
              </CardTitle>
              <CardDescription>
                Influencers scan this to find your business and see available tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-64 h-64 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-6">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(publicPageUrl)}`}
                  alt="Business QR Code"
                  className="w-60 h-60 rounded-lg"
                />
              </div>
              <div className="space-y-3">
                <Button 
                  onClick={handleDownloadQR}
                  className="w-full bg-gradient-primary hover:opacity-90"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR Code
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.open(publicPageUrl, '_blank')}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  View Public Page
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps Card */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
              <CardDescription>
                Get the most out of your Viralist business account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
                  <Badge className="bg-blue-600">1</Badge>
                  <div>
                    <h4 className="font-semibold">Create Your First Task</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Set up campaigns for influencers to promote your business
                    </p>
                    <Button 
                      size="sm" 
                      onClick={() => navigate(`/business/${businessId}/create-task`)}
                    >
                      Create Task
                    </Button>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg">
                  <Badge className="bg-purple-600">2</Badge>
                  <div>
                    <h4 className="font-semibold">Print & Display QR Code</h4>
                    <p className="text-sm text-gray-600">
                      Place your QR code where customers can easily scan it
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                  <Badge className="bg-green-600">3</Badge>
                  <div>
                    <h4 className="font-semibold">Monitor Analytics</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Track QR scans, tasks completed, and business growth
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => navigate(`/business/${businessId}/analytics`)}
                    >
                      View Analytics
                    </Button>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full bg-gradient-primary hover:opacity-90 mt-6"
                onClick={() => navigate(`/business/${businessId}/dashboard`)}
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Business Info Summary */}
        {business && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Business Profile Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-700">Business Name</h4>
                  <p>{business.business_name}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Industry</h4>
                  <p className="capitalize">{business.industry}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Location</h4>
                  <p>{business.location}</p>
                </div>
              </div>
              {business.description && (
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-700">Description</h4>
                  <p className="text-gray-600">{business.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BusinessSuccess;
