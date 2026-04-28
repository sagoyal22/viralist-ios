
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, Download, Share2, ArrowRight, CheckCircle, Rocket } from 'lucide-react';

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
                  className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white"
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

          {/* Get Started Card */}
          <Card className="shadow-xl flex flex-col overflow-hidden relative bg-gradient-to-br from-pink-50 via-white to-purple-50">
            {/* Decorative background blobs */}
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-br from-pink-300/30 to-purple-300/30 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-gradient-to-br from-orange-300/30 to-pink-300/30 rounded-full blur-3xl pointer-events-none" />

            <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-8 md:p-10 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-orange-500 flex items-center justify-center shadow-lg mb-5">
                <Rocket className="w-8 h-8 text-white" />
              </div>

              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                Get Started
              </h3>
              <p className="text-gray-600 max-w-xs mb-8 leading-relaxed">
                Set up your business profile, create your first campaign, and start working with influencers.
              </p>

              <Button
                className="w-full sm:w-auto bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-semibold rounded-full px-10 shadow-lg active:scale-95 transition-transform"
                size="lg"
                onClick={() => navigate('/get-started')}
              >
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              <p className="text-xs text-gray-500 mt-4">
                Takes less than 2 minutes
              </p>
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
